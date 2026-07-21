from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db

from app.services.admin_dashboard_service import (
    admin_dashboard,
    department_statistics,
    monthly_attendance,
    late_employees,
    overtime_employees,
    top_performers
)

router = APIRouter(
    prefix="/admin-dashboard",
    tags=["Admin Dashboard"]
)

@router.get("/")
def dashboard(db: Session = Depends(get_db)):
    return admin_dashboard(db)


@router.get("/department-statistics")
def department_stats(db: Session = Depends(get_db)):
    return department_statistics(db)


@router.get("/monthly-attendance")
def attendance_graph(db: Session = Depends(get_db)):
    return monthly_attendance(db)


@router.get("/late-employees")
def late_list(db: Session = Depends(get_db)):
    return late_employees(db)


@router.get("/overtime")
def overtime(db: Session = Depends(get_db)):
    return overtime_employees(db)


@router.get("/top-performers")
def performers(db: Session = Depends(get_db)):
    return top_performers(db)