from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db

from app.services.analytics_service import *

router = APIRouter(

    prefix="/analytics",

    tags=["Analytics"]

)

@router.get("/monthly-attendance")
def monthly(db: Session = Depends(get_db)):
    return monthly_attendance(db)

@router.get("/department-distribution")
def departments(db: Session = Depends(get_db)):
    return department_distribution(db)

@router.get("/leave-statistics")
def leave(db: Session = Depends(get_db)):
    return leave_statistics(db)

@router.get("/payroll-summary")
def payroll(db: Session = Depends(get_db)):
    return payroll_summary(db)

@router.get("/weekly-attendance")
def weekly(db: Session = Depends(get_db)):
    return last_week_attendance(db)