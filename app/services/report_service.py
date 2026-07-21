from sqlalchemy import func

from app.models.attendance import Attendance
from app.models.employee import Employee
from app.models.department import Department
from calendar import monthrange
from datetime import date

from sqlalchemy.orm import Session

def department_employee_count(db):

    data = (

        db.query(

            Department.department_name,

            func.count(Employee.id)

        )

        .join(
            Employee,
            Employee.department_id == Department.id
        )

        .group_by(
            Department.department_name
        )

        .all()

    )

    return [

        {

            "department": row[0],

            "employees": row[1]

        }

        for row in data

    ]


def monthly_attendance(db):

    data = (

        db.query(

            Attendance.attendance_date,

            func.count(Attendance.id)

        )

        .group_by(
            Attendance.attendance_date
        )

        .all()

    )

    return [

        {

            "date": row[0],

            "attendance": row[1]

        }

        for row in data

    ]


def top_late_employees(db):

    data = (

        db.query(

            Attendance.employee_name,

            func.sum(
                Attendance.late_minutes
            )

        )

        .group_by(
            Attendance.employee_name
        )

        .order_by(

            func.sum(
                Attendance.late_minutes
            ).desc()

        )

        .limit(10)

        .all()

    )

    return [

        {

            "employee": row[0],

            "late_minutes": row[1]

        }

        for row in data

    ]

def daily_report(
    db: Session,
    report_date: date
):

    return db.query(
        Attendance
    ).filter(
        Attendance.attendance_date == report_date
    ).all()

def monthly_report(
    db: Session,
    year: int,
    month: int
):

    start = date(year, month, 1)

    end = date(
        year,
        month,
        monthrange(year, month)[1]
    )

    return db.query(
        Attendance
    ).filter(

        Attendance.attendance_date >= start,

        Attendance.attendance_date <= end

    ).all()

def employee_report(
    db: Session,
    employee_id: str
):

    return db.query(
        Attendance
    ).filter(
        Attendance.employee_id == employee_id
    ).all()

def department_report(
    db: Session,
    department_id: int
):

    employees = db.query(
        Employee
    ).filter(
        Employee.department_id == department_id
    ).all()

    result = []

    for employee in employees:

        attendance = db.query(
            Attendance
        ).filter(
            Attendance.employee_id == employee.employee_id
        ).all()

        result.append({

            "employee": employee.full_name,

            "attendance": attendance

        })

    return result