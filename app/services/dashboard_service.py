from datetime import date
from sqlalchemy import func

from app.models.employee import Employee
from app.models.attendance import Attendance
from app.models.department import Department
from datetime import timedelta
from sqlalchemy import func
from app.models.attendance import Attendance
from app.models.leave import Leave


def get_dashboard_summary(db):

    total_employees = db.query(Employee).count()

    active_employees = db.query(Employee).filter(
        Employee.is_active == True
    ).count()

    total_departments = db.query(Department).count()

    today_present = db.query(Attendance).filter(
        Attendance.attendance_date == date.today(),
        Attendance.is_present == True
    ).count()

    today_absent = max(
        active_employees - today_present,
        0
    )

    pending_leaves = db.query(Leave).filter(
        Leave.status == "Pending"
    ).count()

    late_today = db.query(Attendance).filter(
        Attendance.attendance_date == date.today(),
        Attendance.late_minutes > 0
    ).count()

    # Calculate attendance percentage
    attendance_percentage = 0
    if total_employees > 0:
        attendance_percentage = round((today_present / total_employees) * 100, 2)

    return {
        "total_employees": total_employees,
        "active_employees": active_employees,
        "departments": total_departments,
        "total_departments": total_departments,
        "present_today": today_present,
        "absent_today": today_absent,
        "pending_leave_requests": pending_leaves,
        "late_today": late_today,
        "attendance_percentage": attendance_percentage,
        "attendance_pct": attendance_percentage
    }


def department_summary(db):

    result = []

    departments = db.query(Department).all()

    for department in departments:

        total = db.query(Employee).filter(
            Employee.department_id == department.id
        ).count()

        result.append({

            "department": department.department_name,

            "employees": total

        })

    return result

def attendance_trend(db):

    today = date.today()

    data = []

    for i in range(6, -1, -1):

        day = today - timedelta(days=i)

        count = (

            db.query(Attendance)

            .filter(

                Attendance.attendance_date == day,

                Attendance.is_present == True

            )

            .count()

        )

        data.append({

            "date": day,

            "present": count

        })

    return data

def recent_employees(db):
    """Return recently added employees."""
    return (
        db.query(Employee)
        .order_by(Employee.created_at.desc())
        .limit(10)
        .all()
    )

def top_performers(db):

    employees = (

        db.query(Employee)

        .order_by(
            Employee.performance_score.desc()
        )

        .limit(10)

        .all()

    )

    return [

        {

            "employee_id": e.employee_id,

            "name": e.full_name,

            "department": e.department.department_name if e.department else "",

            "score": e.performance_score

        }

        for e in employees

    ]


def employee_statistics(db, employee_id):

    present = db.query(Attendance).filter(
        Attendance.employee_id == employee_id,
        Attendance.attendance_status == "Present"
    ).count()

    late = db.query(Attendance).filter(
        Attendance.employee_id == employee_id,
        Attendance.attendance_status == "Late"
    ).count()

    leave = db.query(Attendance).filter(
        Attendance.employee_id == employee_id,
        Attendance.attendance_status == "Leave"
    ).count()

    absent = db.query(Attendance).filter(
        Attendance.employee_id == employee_id,
        Attendance.attendance_status == "Absent"
    ).count()

    average_hours = db.query(
        func.avg(Attendance.working_hours)
    ).filter(
        Attendance.employee_id == employee_id
    ).scalar()

    return {

        "present_days": present,

        "late_count": late,

        "leave_days": leave,

        "absent_days": absent,

        "average_working_hours": round(average_hours or 0, 2)

    }

def total_employees(db):

    return db.query(Employee).count()

def active_employees(db):

    return db.query(Employee).filter(
        Employee.is_active == True
    ).count()

def total_departments(db):

    return db.query(Department).count()

def today_attendance(db):

    return db.query(Attendance).filter(
        Attendance.attendance_date == date.today()
    ).count()

def present_today(db):

    return db.query(Attendance).filter(
        Attendance.attendance_date == date.today(),
        Attendance.is_present == True
    ).count()

def on_leave(db):

    return db.query(Leave).filter(
        Leave.status == "Approved",
        Leave.start_date <= date.today(),
        Leave.end_date >= date.today()
    ).count()

def late_today(db):

    return db.query(Attendance).filter(
        Attendance.attendance_date == date.today(),
        Attendance.late_minutes > 0
    ).count()

def average_working_hours(db):

    avg = db.query(
        func.avg(Attendance.working_hours)
    ).scalar()

    return round(avg or 0, 2)

def dashboard_summary(db):

    return {

        "total_employees": total_employees(db),

        "active_employees": active_employees(db),

        "total_departments": total_departments(db),

        "today_attendance": today_attendance(db),

        "present_today": present_today(db),

        "employees_on_leave": on_leave(db),

        "late_today": late_today(db),

        "average_working_hours": average_working_hours(db)

    }