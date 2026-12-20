import math 
import re 
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_, update
from sqlalchemy.orm import selectinload

from app.models.product import Product, ProductImage
from app.models.category import (Category)
from app.schemas.product import (
    ProductCreate,
    ProductUpdate,
    CategoryCreate,
    CategoryUpdate
)
from app.exceptions.handlers import NotFoundException, ConflictException, BadRequestException

def _slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"[^\w\s-]", "", text)
    text = re.sub(r"[\s_-]+", "-", text)
    return text


async def _unique_slug(db: AsyncSession, model, base_slug: str) -> str:
    """
        Append a number suffix if the slug already exists e.g, 'shoes' -> 'shoes-2'
    """
    slug = base_slug
    counter = 1
    while True:
        result = await db.execute(select(model).where(model.slug == slug))
        if not result.scalar_one_or_none():
            return slug
        counter+=1
        slug=f"{base_slug}-{counter}"


async def create_category(db: AsyncSession, data: CategoryCreate) -> Category:
    slug = await _unique_slug(db,Category,_slugify(data.name))
    category = Category(
        name=data.name,
        slug=slug,
        description=data.description,
        image_url=data.image_url,
        parent_id=data.parent_id
    )
    db.add(category)
    await db.flush()
    await db.refresh(category)
    return category


async def search_products(
    db: AsyncSession, 
    search_term: str,
    limit: int = 20
):
    search_term = search_term.strip()

    if not search_term:
        return []

    # Build the same document expression 
    # used by PostgreSQL GIN index
    search_document = func.to_tsvector(
        "simple",
        func.coalesce(Product.name, "")
        + " "
        + func.coalesce(Product.short_description, "")
        + " "
        + func.coalesce(Product.description, "")
    )

    # Convert user input into a full-text query.
    ts_query = func.websearch_to_tsquery(
        "simple",
        search_term
    )

    # Full text matching
    full_text_match = search_document.op("@@")(
        ts_query
    )

    # Trigram fuzzy matching
    fuzzy_match = Product.name.op("%")(
        search_term
    )

    # Combine the two search techniques
    search_condition = or_(
        full_text_match,
        fuzzy_match
    )

    # Calculate relevance 
    full_text_rank = func.ts_rank_cd(
        search_document, 
        ts_query
    )

    fuzzy_rank = func.similarity(
        Product.name,
        search_term
    )

    relevance_score = (
        full_text_rank + fuzzy_rank
    )

    statement = (
        select(
            Product,
            relevance_score.label("score")
        )
        .where(
            Product.is_active.is_(True),
            search_condition
        )
        .order_by(
            relevance_score.desc()
        )
        .limit(limit)
    )

    result = await db.execute(statement)

    return result.all()

async def list_categories(db: AsyncSession) -> list[Category]:
    result = await db.execute(select(Category).order_by(Category.name))
    return list(result.scalars().all())

async def get_category(db: AsyncSession, category_id: int) -> Category:
    result = await db.execute(
        select(Category)
        .options(selectinload(Category.children))
        .where(Category.id == category_id)
    )
    cat = result.scalar_one_or_none()
    if not cat:
        raise NotFoundException("Category", category_id)
    return cat


async def _get_category_for_update(db: AsyncSession, category_id: int) -> Category:
    result = await db.execute(select(Category).where(Category.id == category_id))
    cat = result.scalar_one_or_none()
    if not cat:
        raise NotFoundException("Category", category_id)
    return cat

async def update_category(db: AsyncSession, category_id: int, data: CategoryUpdate) -> Category:
    cat = await _get_category_for_update(db, category_id)
    updates = data.model_dump(exclude_unset=True)

    if "parent_id" in updates:
        parent_id = updates["parent_id"]

        if parent_id == category_id:
            raise BadRequestException("A category cannot be its own parent")

        if parent_id is not None:
            await _get_category_for_update(db, parent_id)

    for field, value in updates.items():
        setattr(cat, field, value)
    await db.flush()
    await db.refresh(cat)
    return cat


async def delete_category(db: AsyncSession, category_id: int) -> None:
    cat = await _get_category_for_update(db, category_id)

    await db.execute(
        update(Category)
        .where(Category.parent_id == category_id)
        .values(parent_id=None)
    )
    await db.execute(
        update(Product)
        .where(Product.category_id == category_id)
        .values(category_id=None)
    )

    await db.delete(cat)
    await db.flush()


# Product Service

async def create_product(
    db: AsyncSession, data: ProductCreate, owner_id: int | None = None
) -> Product:
    slug = await _unique_slug(db, Product, _slugify(data.name))
    payload = data.model_dump(exclude_none=False)
    payload["slug"] = slug
    payload["owner_id"] = owner_id

    product = Product(**payload)

    db.add(product)
    await db.flush()
    await db.refresh(product)
    return product


async def list_products(
        db: AsyncSession,
        page: int = 1,
        page_size: int = 20,
        category_id: int | None = None,
        search: str | None = None,
        featured_only: bool = False
) -> dict:
    
    query = select(Product).where(Product.is_deleted == False)

    if category_id:
        query = query.where(Product.category_id == category_id)
    if featured_only:
        query = query.where(Product.is_featured == True)
    if search:
        search_term = f"%{search}%"
        query = query.where(
            or_(
                Product.name.ilike(search_term),
                Product.description.ilike(search_term)
            )        )

    # Get total count for pagination metadata
    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar_one()

    # Apply pagination
    offset = (page - 1) * page_size
    result = await db.execute(
        query.order_by(Product.created_at.desc()).offset(offset).limit(page_size)
    )
    products = list(result.scalars().all())

    return {
        "items": products,
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": math.ceil(total / page_size) if total else 0,
    }



async def get_product(db: AsyncSession, product_id: int) -> Product:
    result = await db.execute(
        select(Product).where(Product.id == product_id, Product.is_deleted == False)  # noqa: E712
    )
    product = result.scalar_one_or_none()
    if not product:
        raise NotFoundException("Product", product_id)
    return product


async def get_category_by_slug(db:AsyncSession, category_slug: str) -> Category:
    result = await db.execute(
        select(Category)
        .options(selectinload(Category.children))
        .where(Category.slug == category_slug)
    )
    category = result.scalar_one_or_none()
    if not category:
        raise NotFoundException("Category",category_slug)
    return category

async def get_product_by_slug(db: AsyncSession, slug: str) -> Product:
    result = await db.execute(
        select(Product).where(Product.slug == slug, Product.is_deleted == False)
    )
    product = result.scalar_one_or_none()
    if not product:
        raise NotFoundException("Product", slug)
    return product


async def update_product(db: AsyncSession, product_id: int, data: ProductUpdate) -> Product:
    product = await get_product(db, product_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(product, field, value)
    await db.flush()
    await db.refresh(product)
    return product


async def soft_delete_product(db: AsyncSession, product_id: int) -> None:
    """
    Soft-delete — marks as deleted but keeps the DB row.
    Why? Products may be referenced in historical orders.
    """
    product = await get_product(db, product_id)
    product.is_deleted = True
    await db.flush()


async def add_product_image(
    db: AsyncSession,
    product_id: int,
    url: str,
    alt_text: str | None = None,
    is_primary: bool = False,
) -> ProductImage:
    """Add an image record linked to a product after uploading."""
    # If this is set as primary, unset all others first
    if is_primary:
        result = await db.execute(
            select(ProductImage).where(ProductImage.product_id == product_id)
        )
        for img in result.scalars().all():
            img.is_primary = False

    image = ProductImage(
        product_id=product_id,
        url=url,
        alt_text=alt_text,
        is_primary=is_primary,
    )
    db.add(image)
    await db.flush()
    await db.refresh(image)
    return image


async def delete_product_image(
    db: AsyncSession,
    product_id: int,
    image_id: int,
) -> None:
    """Delete a product image that belongs to the given product."""
    await get_product(db, product_id)

    result = await db.execute(
        select(ProductImage).where(
            ProductImage.id == image_id,
            ProductImage.product_id == product_id,
        )
    )
    image = result.scalar_one_or_none()
    if not image:
        raise NotFoundException("Product image", image_id)

    await db.delete(image)
    await db.flush()
