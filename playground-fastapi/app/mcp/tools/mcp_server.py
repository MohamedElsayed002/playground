from contextlib import asynccontextmanager
from typing import AsyncIterator

from jose import JWTError
from mcp.server.mcpserver import Context, MCPServer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import decode_token
from app.db.session import AsyncSessionLocal
from app.models.user import User
from app.mcp.tools.shop_assistant_tools import (
    add_product_to_cart_tool,
    get_all_products_mcp,
    get_current_user_tool,
    get_user_cart_tool,
    get_user_orders_tool,
    remove_product_from_cart_tool,
    search_products_tool,
)


shop_mcp_server = MCPServer("shopping-assistant")


@asynccontextmanager
async def _authenticated_session(ctx: Context) -> AsyncIterator[tuple[AsyncSession, int]]:
    headers = ctx.headers or {}
    authorization = headers.get("authorization", "")
    scheme, separator, token = authorization.partition(" ")
    if not separator or scheme.lower() != "bearer" or not token.strip():
        raise ValueError("A bearer access token is required.")

    try:
        payload = decode_token(token.strip())
        if payload.get("type") != "access":
            raise ValueError("An access token is required.")
        user_id = int(payload["sub"])
    except (JWTError, KeyError, TypeError, ValueError) as exc:
        raise ValueError("The bearer access token is invalid or expired.") from exc

    async with AsyncSessionLocal() as db:
        user = await db.get(User, user_id)
        if user is None or not user.is_active:
            raise ValueError("The authenticated user is unavailable.")
        try:
            yield db, user_id
            await db.commit()
        except Exception:
            await db.rollback()
            raise


@shop_mcp_server.tool()
async def get_current_user(ctx: Context) -> dict[str, str | None]:
    """Get the authenticated customer's profile details."""
    async with _authenticated_session(ctx) as (db, user_id):
        return await get_current_user_tool(db, user_id)


@shop_mcp_server.tool()
async def search_products(query: str, ctx: Context) -> str:
    """Find active products matching the customer's search terms."""
    async with _authenticated_session(ctx) as (db, _user_id):
        return await search_products_tool(db, query)


@shop_mcp_server.tool()
async def get_all_products(ctx: Context, page: int = 1, page_size: int = 10) -> str:
    """List active products, ordered newest first, with pagination."""
    async with _authenticated_session(ctx) as (db, _user_id):
        products = await get_all_products_mcp(db, page, page_size)

    if not products:
        return f"No products found on page {page}."
    return "\n".join(
        f"ID: {product.id}; name: {product.name}; price: {product.price}; "
        f"available stock: {product.stock_quantity}; description: "
        f"{(product.description or '')[:300]}"
        for product in products
    )


@shop_mcp_server.tool()
async def get_user_cart(ctx: Context) -> str:
    """Get the authenticated customer's cart and subtotal."""
    async with _authenticated_session(ctx) as (db, user_id):
        return await get_user_cart_tool(db, user_id)


@shop_mcp_server.tool()
async def get_user_orders(ctx: Context, page: int = 1, page_size: int = 5) -> str:
    """Get a page of the authenticated customer's order history."""
    async with _authenticated_session(ctx) as (db, user_id):
        return await get_user_orders_tool(db, user_id, page, page_size)


@shop_mcp_server.tool()
async def add_product_to_cart(ctx: Context, product_id: int, quantity: int = 1) -> str:
    """Add a product to the authenticated customer's cart."""
    async with _authenticated_session(ctx) as (db, user_id):
        return await add_product_to_cart_tool(db, user_id, product_id, quantity)


@shop_mcp_server.tool()
async def remove_product_from_cart(ctx: Context, product_id: int) -> str:
    """Remove a product from the authenticated customer's cart."""
    async with _authenticated_session(ctx) as (db, user_id):
        return await remove_product_from_cart_tool(db, user_id, product_id)
