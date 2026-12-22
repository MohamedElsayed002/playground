from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_db, require_admin
from app.schemas.admin_dashboard import AdminDashboardStatsResponse
from app.services.admin_dashboard_service import get_admin_dashboard_stats

router = APIRouter(prefix="/admin/dashboard", tags=["Admin Dashboard"])


@router.get(
    "/stats",
    response_model=AdminDashboardStatsResponse,
    dependencies=[Depends(require_admin)],
)
async def read_admin_dashboard_stats(
    days: int = Query(default=30, ge=7, le=90),
    db: AsyncSession = Depends(get_db),
) -> AdminDashboardStatsResponse:
    """Return high-priority store metrics and chart-ready series for the last 7-90 days."""
    return await get_admin_dashboard_stats(db, days=days)
