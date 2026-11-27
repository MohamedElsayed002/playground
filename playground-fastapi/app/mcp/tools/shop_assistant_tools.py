from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.services import order_service, product_service
from app.services.user_service import get_user_by_id
from app.models.product import Product


async def get_current_user_tool(db: AsyncSession, user_id: int) -> dict[str, str | None]:
    user = await get_user_by_id(db, user_id)
    return {
        "first_name": user.first_name,
        "last_name": user.last_name,
        "username": user.username,
        "email": user.email,
    }


async def get_user_cart_tool(db: AsyncSession, user_id: int) -> str:
    user_cart = await order_service.get_cart(db, user_id)
    if not user_cart.items:
        return f"The cart is empty. Cart subtotal: {user_cart.subtotal}."
    items = "\n".join(
        f"Product: {item.product.name if item.product else item.product_id}; "
        f"quantity: {item.quantity}; "
        f"unit price: {item.product.price if item.product else 'unavailable'}"
        for item in user_cart.items
    )
    return f"Cart items:\n{items}\nCart subtotal: {user_cart.subtotal}."


async def get_user_orders_tool(
    db: AsyncSession, user_id: int, page: int = 1, page_size: int = 5
) -> str:
    if page < 1 or page_size < 1 or page_size > 50:
        return "Page must be at least 1 and page size must be between 1 and 50."

    result = await order_service.list_user_orders(db, user_id, page, page_size)
    if not result["items"]:
        return f"No orders found on page {page}. Total orders: {result['total']}."
    orders = "\n".join(
        f"Order {order.order_number}; status: {order.status.value}; "
        f"payment status: {order.payment_status.value}; total: {order.total}"
        for order in result["items"]
    )
    return (
        f"Orders (page {result['page']} of {result['pages']}):\n{orders}\n"
        f"Total orders: {result['total']}."
    )


async def search_products_tool(db: AsyncSession, query: str) -> str:
    query = query.strip()
    if len(query) < 2 or len(query) > 100:
        return "Search terms must be between 2 and 100 characters."
    result = await product_service.list_products(db, page=1, page_size=10, search=query)
    products = result["items"]
    if not products:
        return "No matching products were found."
    return "\n".join(
        f"ID: {product.id}; name: {product.name}; price: {product.price}; "
        f"available stock: {product.stock_quantity}; description: "
        f"{(product.description or '')[:300]}"
        for product in products
    )


async def get_all_products_mcp(
    db: AsyncSession, page: int = 1, page_size: int = 10
) -> list[Product]:
    if page < 1 or page_size < 1 or page_size > 50:
        raise ValueError("Page must be at least 1 and page size must be between 1 and 50.")

    offset = (page - 1) * page_size
    result = await db.execute(
        select(Product)
        .where(Product.is_active.is_(True), Product.is_deleted.is_(False))
        .order_by(Product.created_at.desc())
        .offset(offset)
        .limit(page_size)
    )
    return list(result.scalars().all())


async def add_product_to_cart_tool(
    db: AsyncSession, user_id: int, product_id: int, quantity: int = 1
) -> str:
    if product_id <= 0 or quantity < 1 or quantity > 100:
        return "Product ID must be positive and quantity must be between 1 and 100."
    cart = await order_service.add_to_cart(db, user_id, product_id, quantity)
    added_item = next(item for item in cart.items if item.product_id == product_id)
    return (
        f"Added {quantity} of {added_item.product.name} to the cart. "
        f"Cart subtotal: {cart.subtotal}."
    )


async def remove_product_from_cart_tool(
    db: AsyncSession, user_id: int, product_id: int
) -> str:
    if product_id <= 0:
        return "Product ID must be positive."
    await order_service.remove_item(db, user_id, product_id)
    return f"Removed product {product_id} from the cart."
