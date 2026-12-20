from alembic import op


revision = "20261219_01"
down_revision = "20261028_01"
branch_labels = None
depends_on = None



def upgrade() -> None:

    op.execute(
        "CREATE EXTENSION IF NOT EXISTS pg_trgm"
    )

    # Full text Search index
    op.execute("""

    CREATE INDEX product_search_fts_idx
    ON products
    USING GIN (
        to_tsvector(
            'simple',
            coalesce(name, '') || ' ' || 
            coalesce(short_description, '') || ' ' ||
            coalesce(description, '')
        )
    )
    """)

    # Fuzzy search index
    op.execute("""
    CREATE INDEX products_name_trgm_idx
    ON products
    USING GIN (name gin_trgm_ops)
    """)

def downgrade() -> None:
    op.execute(
        "DROP INDEX IF EXISTS products_name_trgm_idx"
    )

    op.execute(
        "DROP INDEX IF EXISTS product_search_fts_idx"
    )
