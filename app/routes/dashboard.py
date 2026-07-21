from fastapi import APIRouter, Depends

from sqlalchemy.orm import Session

from app.database import get_db

from app.services.analytics_service import (
    get_admin_dashboard
)



from app.services.dashboard_service import get_dashboard_summary
from app.services.dashboard_service import (
    department_summary,
    attendance_trend,
    recent_employees,
    top_performers
)
from app.services.admin_dashboard_service import monthly_attendance
from app.services.performance_service import calculate_performance

router = APIRouter(

    prefix="/dashboard",

    tags=["Dashboard"]

)



@router.get("/admin")
def admin_dashboard(

    db:Session=Depends(get_db)

):


    return get_admin_dashboard(db)


@router.get("/summary")
def dashboard_summary(
    db: Session = Depends(get_db)
):

    return get_dashboard_summary(db)

@router.get("/department-summary")
def get_department_summary(
    db: Session = Depends(get_db)
):

    return department_summary(db)

@router.get("/monthly-attendance")
def get_monthly_attendance(
    db: Session = Depends(get_db)
):

    return monthly_attendance(db)

@router.get("/recent-employees")
def get_recent_employees(
    db: Session = Depends(get_db)
):

    return recent_employees(db)  

@router.get("/attendance-trend")
def get_attendance_trend(
    db: Session = Depends(get_db)
):

    return attendance_trend(db)

@router.get("/top-performers")
def get_top_performers(
    db: Session = Depends(get_db)
):

    return top_performers(db)

@router.get("/performance/{employee_id}")
def performance(
    employee_id: str,
    db: Session = Depends(get_db)
):

    return calculate_performance(
        db,
        employee_id
    )

@router.get("/departments")
def department_dashboard(
    db: Session = Depends(get_db)
):

    return department_summary(db)