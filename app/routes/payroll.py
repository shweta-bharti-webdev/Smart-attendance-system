from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

import os

from app.database import get_db
from app.models.employee import Employee
from app.models.payroll import Payroll
from app.services.payroll_service import generate_payroll
from app.services.pdf_service import generate_salary_slip
from app.services.payroll_calculation_service import calculate_salary

router = APIRouter(
    prefix="/payroll",
    tags=["Payroll"]
)


# -----------------------------
# Generate Payroll
# -----------------------------
@router.post("/generate")
def generate_employee_payroll(
    employee_id: str,
    month: int,
    year: int,
    db: Session = Depends(get_db)
):

    payroll, error = generate_payroll(
        db,
        employee_id,
        month,
        year
    )

    if error:
        raise HTTPException(
            status_code=404,
            detail=error
        )

    return {
        "message": "Payroll Generated Successfully",
        "employee_id": payroll.employee_id,
        "month": payroll.month,
        "year": payroll.year,
        "basic_salary": payroll.basic_salary,
        "present_days": payroll.present_days,
        "late_days": payroll.late_count,
        "late_count": payroll.late_count,
        "half_days": 0,
        "absent_days": payroll.absent_days,
        "leave_days": payroll.leave_days,
        "deduction": payroll.deductions,
        "deductions": payroll.deductions,
        "bonus": payroll.bonus,
        "net_salary": payroll.net_salary,
        "salary_slip": f"pdfs/{payroll.employee_id}_{payroll.month}_{payroll.year}.pdf"
    }
# -----------------------------
# Get Payroll History
# -----------------------------
@router.get("/{employee_id}")
def get_employee_payroll(
    employee_id: str,
    db: Session = Depends(get_db)
):

    payrolls = (
        db.query(Payroll)
        .filter(
            Payroll.employee_id == employee_id
        )
        .all()
    )

    return payrolls


# -----------------------------
# Download Salary Slip
# -----------------------------
@router.get("/salary-slip/{employee_id}/{month}/{year}")
def download_salary_slip(
    employee_id: str,
    month: int,
    year: int
):

    filename = f"{employee_id}_{month}_{year}.pdf"

    filepath = os.path.join(
        "pdfs",
        filename
    )

    if not os.path.exists(filepath):

        raise HTTPException(
            status_code=404,
            detail="Salary slip not found."
        )

    return FileResponse(
        path=filepath,
        media_type="application/pdf",
        filename=filename
    )

@router.get("/calculate/{employee_id}")
def calculate(
    employee_id: str,
    db: Session = Depends(get_db)
):

    return calculate_salary(
        db,
        employee_id
    )