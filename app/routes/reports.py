from fastapi import APIRouter, Depends

from sqlalchemy.orm import Session

from app.database import get_db

from app.services.report_service import department_employee_count, monthly_attendance, top_late_employees
from datetime import date
from fastapi.responses import FileResponse

from app.services.excel_service import attendance_to_excel
from app.services.pdf_service import generate_attendance_report
from fastapi.responses import FileResponse
from app.services.report_service import (
    daily_report,
    monthly_report,
    employee_report,
    department_report
)
router = APIRouter(
    prefix="/reports",
    tags=["Reports"]
)


@router.get("/departments")
def department_report(
    db: Session = Depends(get_db)
):

    return department_employee_count(db)

@router.get("/monthly-attendance")
def attendance_graph(
    db: Session = Depends(get_db)
):

    return monthly_attendance(db)

@router.get("/late-ranking")
def late_ranking(
    db: Session = Depends(get_db)
):

    return top_late_employees(db)

@router.get("/daily")
def daily(

    report_date: date,

    db: Session = Depends(get_db)

):

    return daily_report(

        db,

        report_date

    )

@router.get("/monthly")
def monthly(

    year: int,

    month: int,

    db: Session = Depends(get_db)

):

    return monthly_report(

        db,

        year,

        month

    )

@router.get("/employee/{employee_id}")
def employee(

    employee_id: str,

    db: Session = Depends(get_db)

):

    return employee_report(

        db,

        employee_id

    )

@router.get("/department/{department_id}")
def department(

    department_id: int,

    db: Session = Depends(get_db)

):

    return department_report(

        db,

        department_id

    )

@router.get("/excel")
def attendance_excel(

    db: Session = Depends(get_db)

):

    records = daily_report(

        db,

        date.today()

    )

    filename = "attendance_report.xlsx"

    attendance_to_excel(

        records,

        filename

    )

    return FileResponse(

        filename,

        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",

        filename=filename

    )

@router.get("/pdf")
def attendance_pdf(

    db: Session = Depends(get_db)

):

    records = daily_report(

        db,

        date.today()

    )

    filename = "attendance_report.pdf"

    generate_attendance_report(

        records,

        filename

    )

    return FileResponse(

        filename,

        media_type="application/pdf",

        filename=filename

    )

@router.get("/monthly/pdf")
def monthly_pdf(

    year:int,

    month:int,

    db:Session=Depends(get_db)

):

    records = monthly_report(

        db,

        year,

        month

    )

    filename = f"Attendance_{month}_{year}.pdf"

    generate_attendance_report(

        records,

        filename

    )

    return FileResponse(

        filename,

        media_type="application/pdf",

        filename=filename

    )

@router.get("/employee/{employee_id}/pdf")
def employee_pdf(

    employee_id:str,

    db:Session=Depends(get_db)

):

    records = employee_report(

        db,

        employee_id

    )

    filename = f"{employee_id}.pdf"

    generate_attendance_report(

        records,

        filename

    )

    return FileResponse(

        filename,

        media_type="application/pdf",

        filename=filename

    )