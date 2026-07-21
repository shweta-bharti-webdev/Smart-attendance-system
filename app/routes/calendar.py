from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db

from app.services.calendar_service import get_month_calendar

router = APIRouter(
    prefix="/calendar",
    tags=["Calendar"]
)


# ------------------------------------
# Monthly Calendar
# ------------------------------------

@router.get("/{employee_id}/{year}/{month}")
def attendance_calendar(
    employee_id: str,
    year: int,
    month: int,
    db: Session = Depends(get_db)
):

    return get_month_calendar(
        db,
        employee_id,
        year,
        month
    )