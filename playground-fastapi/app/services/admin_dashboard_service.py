from datetime import date, datetime, time, timedelta, timezone
from decimal import Decimal

from sqlalchemy import Date, case, cast, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.order import Order, OrderStatus, PaymentStatus
from app.models.product import Product
from app.schemas.admin_dashboard import (
    AdminDashboardStatsResponse,
    DashboardInventorySummary,
    DashboardOrderStatusCount,
    DashboardPeriod,
    DashboardRevenuePoint,
    DashboardRevenueSummary,
    DashboardStockAlertProduct,
    DashboardStockStatusCount,
)

LOW_STOCK_THRESHOLD = 5
MAX_STOCK_ALERT_PRODUCTS = 10
CAPTURED_PAYMENT_STATUSES = (PaymentStatus.PAID, PaymentStatus.REFUNDED)
DASHBOARD_ORDER_STATUSES = (
    OrderStatus.PENDING,
    OrderStatus.CONFIRMED,
    OrderStatus.CANCELLED,
    OrderStatus.REFUNDED,
)


async def get_admin_dashboard_stats(
    db: AsyncSession,
    days: int = 30,
) -> AdminDashboardStatsResponse:
    today = datetime.now(timezone.utc).date()
    start_date = today - timedelta(days=days - 1)
    start_at = datetime.combine(start_date, time.min, tzinfo=timezone.utc)
    end_at = datetime.combine(today + timedelta(days=1), time.min, tzinfo=timezone.utc)

    revenue_row = (
        await db.execute(
            select(
                func.coalesce(func.sum(Order.subtotal), Decimal("0")),
                func.coalesce(func.sum(Order.total), Decimal("0")),
                func.count(Order.id),
            ).where(Order.payment_status.in_(CAPTURED_PAYMENT_STATUSES))
        )
    ).one()
    merchandise_sales, gross_cash_collected, captured_order_count = revenue_row

    status_rows = await db.execute(
        select(Order.status, func.count(Order.id))
        .where(Order.status.in_(DASHBOARD_ORDER_STATUSES))
        .group_by(Order.status)
    )
    order_counts = {status: 0 for status in DASHBOARD_ORDER_STATUSES}
    for order_status, count in status_rows.all():
        order_counts[order_status] = count

    order_date = cast(Order.created_at, Date)
    daily_rows = await db.execute(
        select(
            order_date.label("order_date"),
            func.count(Order.id),
            func.coalesce(func.sum(Order.subtotal), Decimal("0")),
            func.coalesce(func.sum(Order.total), Decimal("0")),
        )
        .where(
            Order.payment_status.in_(CAPTURED_PAYMENT_STATUSES),
            Order.created_at >= start_at,
            Order.created_at < end_at,
        )
        .group_by(order_date)
        .order_by(order_date)
    )
    daily_revenue_by_date = {
        row_date: (captured_orders, sales, collected)
        for row_date, captured_orders, sales, collected in daily_rows.all()
    }
    revenue_by_day = [
        DashboardRevenuePoint(
            order_date=day,
            captured_orders=daily_revenue_by_date.get(
                day, (0, Decimal("0"), Decimal("0"))
            )[0],
            merchandise_sales=daily_revenue_by_date.get(
                day, (0, Decimal("0"), Decimal("0"))
            )[1],
            gross_cash_collected=daily_revenue_by_date.get(
                day, (0, Decimal("0"), Decimal("0"))
            )[2],
        )
        for day in (
            start_date + timedelta(days=offset)
            for offset in range(days)
        )
    ]

    active_products = (
        Product.is_active.is_(True),
        Product.is_deleted.is_(False),
    )
    stock_status = case(
        (Product.stock_quantity <= 0, "out_of_stock"),
        (Product.stock_quantity <= LOW_STOCK_THRESHOLD, "low_stock"),
        else_="in_stock",
    )
    stock_rows = await db.execute(
        select(stock_status.label("status"), func.count(Product.id))
        .where(*active_products)
        .group_by(stock_status)
    )
    stock_counts = {
        "in_stock": 0,
        "low_stock": 0,
        "out_of_stock": 0,
    }
    for status, count in stock_rows.all():
        stock_counts[status] = count

    out_of_stock_rows = await db.execute(
        select(Product.id, Product.name, Product.sku, Product.stock_quantity)
        .where(*active_products, Product.stock_quantity <= 0)
        .order_by(Product.name)
        .limit(MAX_STOCK_ALERT_PRODUCTS)
    )
    low_stock_rows = await db.execute(
        select(Product.id, Product.name, Product.sku, Product.stock_quantity)
        .where(
            *active_products,
            Product.stock_quantity > 0,
            Product.stock_quantity <= LOW_STOCK_THRESHOLD,
        )
        .order_by(Product.stock_quantity, Product.name)
        .limit(MAX_STOCK_ALERT_PRODUCTS)
    )

    def stock_alerts(rows) -> list[DashboardStockAlertProduct]:
        return [
            DashboardStockAlertProduct(
                product_id=product_id,
                name=name,
                sku=sku,
                stock_quantity=stock_quantity,
            )
            for product_id, name, sku, stock_quantity in rows
        ]

    return AdminDashboardStatsResponse(
        generated_at=datetime.now(timezone.utc),
        period=DashboardPeriod(
            days=days,
            start_date=start_date,
            end_date=today,
        ),
        revenue=DashboardRevenueSummary(
            merchandise_sales=merchandise_sales,
            gross_cash_collected=gross_cash_collected,
            captured_order_count=captured_order_count,
        ),
        revenue_by_day=revenue_by_day,
        orders_by_status=[
            DashboardOrderStatusCount(status=status, count=count)
            for status, count in order_counts.items()
        ],
        inventory=DashboardInventorySummary(
            active_product_count=sum(stock_counts.values()),
            low_stock_threshold=LOW_STOCK_THRESHOLD,
            out_of_stock_count=stock_counts["out_of_stock"],
            low_stock_count=stock_counts["low_stock"],
            stock_distribution=[
                DashboardStockStatusCount(status=status, count=stock_counts[status])
                for status in ("in_stock", "low_stock", "out_of_stock")
            ],
            out_of_stock_products=stock_alerts(out_of_stock_rows.all()),
            low_stock_products=stock_alerts(low_stock_rows.all()),
        ),
    )
