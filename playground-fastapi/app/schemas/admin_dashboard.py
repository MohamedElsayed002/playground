from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel


class DashboardPeriod(BaseModel):
    days: int
    start_date: date
    end_date: date


class DashboardRevenueSummary(BaseModel):
    merchandise_sales: Decimal
    gross_cash_collected: Decimal
    captured_order_count: int


class DashboardRevenuePoint(BaseModel):
    order_date: date
    captured_orders: int
    merchandise_sales: Decimal
    gross_cash_collected: Decimal


class DashboardOrderStatusCount(BaseModel):
    status: Literal["pending", "confirmed", "cancelled", "refunded"]
    count: int


class DashboardStockStatusCount(BaseModel):
    status: Literal["in_stock", "low_stock", "out_of_stock"]
    count: int


class DashboardStockAlertProduct(BaseModel):
    product_id: int
    name: str
    sku: str | None
    stock_quantity: int


class DashboardInventorySummary(BaseModel):
    active_product_count: int
    low_stock_threshold: int
    out_of_stock_count: int
    low_stock_count: int
    stock_distribution: list[DashboardStockStatusCount]
    out_of_stock_products: list[DashboardStockAlertProduct]
    low_stock_products: list[DashboardStockAlertProduct]


class AdminDashboardStatsResponse(BaseModel):
    generated_at: datetime
    period: DashboardPeriod
    revenue: DashboardRevenueSummary
    revenue_by_day: list[DashboardRevenuePoint]
    orders_by_status: list[DashboardOrderStatusCount]
    inventory: DashboardInventorySummary
