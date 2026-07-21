from datetime import date

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.employee import Employee
from app.models.attendance import Attendance
from app.models.department import Department
from app.models.leave import Leave
from app.models.holiday import Holiday
from sqlalchemy import extract




def admin_dashboard(db: Session):

    today = date.today()

    total_employees = db.query(Employee).count()

    active_employees = db.query(Employee).filter(
        Employee.is_active == True
    ).count()

    departments = db.query(Department).count()

    present = db.query(Attendance).filter(
        Attendance.attendance_date == today,
        Attendance.attendance_status == "Present"
    ).count()

    late = db.query(Attendance).filter(
        Attendance.attendance_date == today,
        Attendance.attendance_status == "Late"
    ).count()

    leave = db.query(Attendance).filter(
        Attendance.attendance_date == today,
        Attendance.attendance_status == "Leave"
    ).count()

    absent = total_employees - present - leave

    attendance_percentage = 0

    if total_employees > 0:
        attendance_percentage = round(
            (present / total_employees) * 100,
            2
        )

    average_hours = db.query(
        func.avg(Attendance.working_hours)
    ).scalar()

    pending_leave = db.query(Leave).filter(
        Leave.status == "Pending"
    ).count()

    upcoming_holidays = db.query(Holiday).filter(
        Holiday.holiday_date >= today
    ).count()

    return {

        "total_employees": total_employees,

        "active_employees": active_employees,

        "departments": departments,

        "today_present": present,

        "today_absent": absent,

        "today_leave": leave,

        "late_employees": late,

        "attendance_percentage": attendance_percentage,

        "average_working_hours": round(
            average_hours or 0,
            2
        ),

        "pending_leave_requests": pending_leave,

        "upcoming_holidays": upcoming_holidays

    }




def department_statistics(db):

    data = (

        db.query(

            Department.department_name,

            func.count(Employee.id)

        )

        .outerjoin(

            Employee,

            Department.id == Employee.department_id

        )

        .group_by(

            Department.department_name

        )

        .all()

    )

    result = []

    for dept in data:

        result.append({

            "department": dept[0],

            "employees": dept[1]

        })

    return result


def monthly_attendance(db):

    data = (

        db.query(

            extract("month", Attendance.attendance_date),

            func.count(Attendance.id)

        )

        .filter(

            Attendance.is_present == True

        )

        .group_by(

            extract("month", Attendance.attendance_date)

        )

        .all()

    )

    months = [

        "Jan","Feb","Mar","Apr","May","Jun",

        "Jul","Aug","Sep","Oct","Nov","Dec"

    ]

    graph = []

    for month, total in data:

        graph.append({

            "month": months[int(month)-1],

            "attendance": total

        })

    return graph


# ── Aliases / additions required by admin.py route ──────────────────

def get_dashboard(db: Session):
    """Alias used by /admin/dashboard route."""
    return admin_dashboard(db)


def attendance_list(db: Session):
    """Return all attendance records joined with employee name."""
    from app.models.attendance import Attendance
    from app.models.employee import Employee

    rows = (
        db.query(Attendance, Employee.full_name)
        .join(Employee, Attendance.employee_id == Employee.employee_id, isouter=True)
        .order_by(Attendance.attendance_date.desc())
        .all()
    )
    result = []
    for att, emp_name in rows:
        result.append({
            "id":             att.id,
            "employee_id":    att.employee_id,
            "employee_name":  emp_name or att.employee_id,
            "date":           str(att.attendance_date),
            "check_in_time":  str(att.check_in) if att.check_in else None,
            "check_out_time": str(att.check_out) if att.check_out else None,
            "status":         att.attendance_status,
            "working_hours":  att.working_hours,
        })
    return result


def employee_attendance(db: Session, employee_id: str):
    """Return attendance records for a single employee."""
    from app.models.attendance import Attendance
    from app.models.employee import Employee

    emp = db.query(Employee).filter(Employee.employee_id == employee_id).first()
    rows = (
        db.query(Attendance)
        .filter(Attendance.employee_id == employee_id)
        .order_by(Attendance.attendance_date.desc())
        .all()
    )
    emp_name = emp.full_name if emp else employee_id
    result = []
    for att in rows:
        result.append({
            "id":             att.id,
            "employee_id":    att.employee_id,
            "employee_name":  emp_name,
            "date":           str(att.attendance_date),
            "check_in_time":  str(att.check_in) if att.check_in else None,
            "check_out_time": str(att.check_out) if att.check_out else None,
            "status":         att.attendance_status,
            "working_hours":  att.working_hours,
        })
    return result


# ────────────────────────────────────────────────────────────────────

def late_employees(db):


    return db.query(

        Attendance

    ).filter(

        Attendance.attendance_status == "Late"

    ).all()

def overtime_employees(db):

    return db.query(

        Attendance

    ).filter(

        Attendance.overtime_minutes > 0

    ).all()

def top_performers(db):

    return (

        db.query(Attendance.employee_name)

        .filter(

            Attendance.working_hours >= 8

        )

        .group_by(

            Attendance.employee_name

        )

        .order_by(

            func.count().desc()

        )

        .limit(10)

        .all()

    )