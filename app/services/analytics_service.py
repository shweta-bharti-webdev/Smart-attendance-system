from datetime import date, datetime

from sqlalchemy import func

from app.models.employee import Employee
from app.models.attendance import Attendance
from app.models.department import Department
from datetime import date
from sqlalchemy import func, extract

from app.models.attendance import Attendance
from app.models.employee import Employee
from app.models.leave import Leave
from app.models.department import Department
from app.models.payroll import Payroll


def get_admin_dashboard(db):


    total_employees = db.query(
        Employee
    ).count()



    today = date.today()



    today_present = db.query(
        Attendance
    ).filter(
        Attendance.attendance_date == today,
        Attendance.is_present == True
    ).count()



    today_absent = (
        total_employees -
        today_present
    )



    late_employees = db.query(
        Attendance
    ).filter(

        Attendance.attendance_date == today,

        Attendance.late_minutes > 0

    ).count()



    total_departments = db.query(
        Department
    ).count()



    # Attendance Percentage


    total_attendance = db.query(
        Attendance
    ).count()


    if total_attendance > 0:

        present_count = db.query(
            Attendance
        ).filter(
            Attendance.is_present == True
        ).count()


        attendance_percentage = (
            present_count /
            total_attendance
        ) * 100

    else:

        attendance_percentage = 0



    # Average Working Hours


    avg_hours = db.query(
        func.avg(
            Attendance.working_hours
        )
    ).scalar()



    if avg_hours is None:
        avg_hours = 0



    # Average Check-in


    avg_checkin = db.query(
        func.avg(
            Attendance.check_in
        )
    ).scalar()



    return {


        "total_employees":
            total_employees,


        "today_present":
            today_present,


        "today_absent":
            today_absent,


        "late_employees":
            late_employees,


        "departments":
            total_departments,


        "attendance_percentage":
            round(
                attendance_percentage,
                2
            ),


        "average_working_hours":
            round(
                avg_hours,
                2
            )

    }

def monthly_attendance(db):

    data = (
        db.query(
            extract("month", Attendance.attendance_date).label("month"),
            func.count(Attendance.id)
        )
        .group_by(
            extract("month", Attendance.attendance_date)
        )
        .all()
    )

    return [

        {
            "month": int(month),
            "attendance": count
        }

        for month, count in data
    ]

def department_distribution(db):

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

            "department": department,

            "employees": total

        }

        for department, total in data

    ]

def leave_statistics(db):

    approved = db.query(Leave).filter(
        Leave.status == "Approved"
    ).count()

    pending = db.query(Leave).filter(
        Leave.status == "Pending"
    ).count()

    rejected = db.query(Leave).filter(
        Leave.status == "Rejected"
    ).count()

    return {

        "approved": approved,

        "pending": pending,

        "rejected": rejected

    }

def payroll_summary(db):
    data = (
        db.query(
            Payroll.month,
            Payroll.year,
            func.sum(Payroll.net_salary)
        )
        .group_by(Payroll.year, Payroll.month)
        .all()
    )
    
    result = []
    for month, year, net_salary in data:
        result.append({
            "month": f"{month} {year}",
            "net_salary": net_salary or 0
        })
    return result

from datetime import timedelta

def last_week_attendance(db):

    result = []

    for i in range(6, -1, -1):

        current = date.today() - timedelta(days=i)

        total = db.query(
            Attendance
        ).filter(
            Attendance.attendance_date == current
        ).count()

        result.append({

            "date": str(current),

            "attendance": total

        })

    return result