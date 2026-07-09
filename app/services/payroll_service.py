from calendar import monthrange
from datetime import datetime, date

from sqlalchemy.orm import Session

from app.models.employee import Employee
from app.models.attendance import Attendance
from app.models.payroll import Payroll

def calculate_salary(
    basic_salary,
    present,
    half_day,
    absent,
    total_days
):

    working_days = 26

    per_day = basic_salary / working_days

    deduction = (
        absent * per_day
    ) + (
        half_day * per_day * 0.5
    )

    net_salary = (
        basic_salary - deduction
    )

    return round(deduction, 2), round(net_salary, 2)

def generate_payroll(
    db: Session,
    employee_id: str,
    month: int,
    year: int
):

    employee = (
        db.query(Employee)
        .filter(
            Employee.employee_id == employee_id
        )
        .first()
    )

    if not employee:
        return None, "Employee not found."
    
    existing_payroll = (
    db.query(Payroll)
    .filter(
        Payroll.employee_id == employee_id,
        Payroll.month == month,
        Payroll.year == year
    )
    .first()
)

    if existing_payroll:
        return None, "Payroll already generated for this month."

    from datetime import date

    attendance = (
    db.query(Attendance)
    .filter(
        Attendance.employee_id == employee_id,
        Attendance.attendance_date >= date(year, month, 1),
        Attendance.attendance_date < date(
            year + (month // 12),
            (month % 12) + 1,
            1
        )
    )
    .all()
)

    present = 0
    late = 0
    half_day = 0
    absent = 0

    for record in attendance:

        if record.status == "Present":
            present += 1

        elif record.status == "Late":
            late += 1
            present += 1

        elif record.status == "Half Day":
            half_day += 1

        elif record.status == "Absent":
            absent += 1

        elif record.status == "Leave":
            present += 1

    total_days = monthrange(
        year,
        month
    )[1]

    deduction, net_salary = calculate_salary(
    basic_salary=employee.salary,
    present=present,
    half_day=half_day,
    absent=absent,
    total_days=total_days
    )

    bonus = 0

    net_salary += bonus

    payroll = Payroll(

        employee_id=employee.employee_id,

        month=month,

        year=year,

        basic_salary=employee.salary,

        present_days=present,

        late_days=late,

        half_days=half_day,

        absent_days=absent,

        deduction=deduction,

        bonus=0,

        net_salary=net_salary

    )

    db.add(payroll)

    db.commit()

    db.refresh(payroll)

    try:
        from app.services.pdf_service import generate_salary_slip

        generate_salary_slip(
            payroll,
            employee
        )
    except Exception:
        pass

    return payroll, None