from calendar import monthrange
from datetime import datetime, date

from sqlalchemy.orm import Session, joinedload

from app.models.employee import Employee
from app.models.attendance import Attendance
from app.models.payroll import Payroll
from app.models.leave import Leave
from app.services.audit_service import create_audit_log
from app.services.pdf_service import generate_salary_slip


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
    db,
    employee_id,
    month,
    year
):


    employee = db.query(
        Employee
    ).options(
        joinedload(Employee.department)
    ).filter(
        Employee.employee_id == employee_id
    ).first()


    if not employee:
        return None, "Employee not found"



    # Total Working Days

    present_days = db.query(
        Attendance
    ).filter(

        Attendance.employee_id == employee_id,

        Attendance.attendance_status.in_(
            [
                "Present",
                "Late"
            ]
        )

    ).count()



    absent_days = db.query(
        Attendance
    ).filter(

        Attendance.employee_id == employee_id,

        Attendance.attendance_status=="Absent"

    ).count()



    leave_days = db.query(
        Leave
    ).filter(

        Leave.employee_id == employee_id,

        Leave.status=="Approved"

    ).count()



    late_count = db.query(
        Attendance
    ).filter(

        Attendance.employee_id == employee_id,

        Attendance.late_minutes > 0

    ).count()



    overtime = db.query(
        Attendance
    ).filter(

        Attendance.employee_id == employee_id

    ).with_entities(
        Attendance.working_hours
    ).all()



    overtime_hours = 0


    for hour in overtime:

        if hour[0] and hour[0] > 9:

            overtime_hours += hour[0]-9



    # Salary Calculation

    monthly_salary = employee.salary


    per_day_salary = (
        monthly_salary / 30
    )


    deduction = (
        absent_days * per_day_salary
    )


    late_deduction = (
        late_count * 50
    )


    total_deduction = (
        deduction +
        late_deduction
    )



    net_salary = (
        monthly_salary -
        total_deduction
    )


    payroll = Payroll(

        employee_id=employee_id,

        month=month,

        year=year,

        basic_salary=monthly_salary,

        present_days=present_days,

        absent_days=absent_days,

        leave_days=leave_days,

        late_count=late_count,

        overtime_hours=overtime_hours,

        deductions=total_deduction,

        bonus=0,

        net_salary=net_salary,

        generated_date=date.today()

    )


    db.add(payroll)

    db.commit()
    
    # Generate PDF Salary Slip
    try:
        generate_salary_slip(payroll, employee)
    except Exception as e:
        print(f"Warning: Could not generate PDF for {employee.employee_id}: {e}")
    
    create_audit_log(

    db,

    "ADMIN",

    "Admin",

    "Generate",

    "Payroll",

    f"Generated Salary Slip for {employee.employee_id}"

    )

    db.refresh(payroll)


    return payroll, None