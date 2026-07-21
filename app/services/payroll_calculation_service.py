from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.employee import Employee
from app.models.attendance import Attendance
from app.models.leave import Leave
from app.models.office_settings import OfficeSettings


def calculate_salary(
    db: Session,
    employee_id: str
):

    employee = db.query(Employee).filter(
        Employee.employee_id == employee_id
    ).first()

    if employee is None:
        return None

    office = db.query(
        OfficeSettings
    ).first()

    working_days = db.query(
        Attendance
    ).filter(
        Attendance.employee_id == employee_id,
        Attendance.is_present == True
    ).count()

    overtime_minutes = db.query(
        func.sum(
            Attendance.overtime_minutes
        )
    ).filter(
        Attendance.employee_id == employee_id
    ).scalar() or 0

    unpaid_leave = db.query(
        Leave
    ).filter(
        Leave.employee_id == employee_id,
        Leave.leave_type == "Unpaid",
        Leave.status == "Approved"
    ).count()

    basic_salary = employee.salary

    daily_salary = basic_salary / office.working_days

    leave_deduction = daily_salary * unpaid_leave

    overtime_bonus = overtime_minutes * 2

    gross_salary = basic_salary + overtime_bonus

    net_salary = gross_salary - leave_deduction

    return {

        "basic_salary": basic_salary,

        "working_days": working_days,

        "overtime_bonus": overtime_bonus,

        "leave_deduction": leave_deduction,

        "gross_salary": gross_salary,

        "net_salary": net_salary

    }