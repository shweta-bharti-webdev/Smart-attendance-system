from datetime import date

from app.models.employee import Employee
from app.models.attendance import Attendance


def get_dashboard(db):

    total_employees = db.query(
        Employee
    ).count()

    present_today = db.query(
        Attendance
    ).filter(
        Attendance.attendance_date == date.today()
    ).count()

    absent_today = total_employees - present_today

    late_today = db.query(
        Attendance
    ).filter(
        Attendance.attendance_date == date.today(),
        Attendance.status == "Late"
    ).count()

    half_day = db.query(
        Attendance
    ).filter(
        Attendance.attendance_date == date.today(),
        Attendance.status == "Half Day"
    ).count()

    early_leave = db.query(
        Attendance
    ).filter(
        Attendance.attendance_date == date.today(),
        Attendance.status == "Early Leave"
    ).count()

    return {

        "total_employees": total_employees,

        "present_today": present_today,

        "absent_today": absent_today,

        "late_today": late_today,

        "half_day": half_day,

        "early_leave": early_leave

    }

def attendance_list(db):

    attendance = db.query(
        Attendance
    ).all()

    result = []

    for record in attendance:

        result.append({

            "employee_id": record.employee_id,

            "employee_name": record.employee_name,

            "date": record.attendance_date.isoformat() if record.attendance_date else None,

            "check_in": record.check_in.strftime("%H:%M:%S") if record.check_in else None,

            "check_out": record.check_out.strftime("%H:%M:%S") if record.check_out else None,

            "working_hours": record.working_hours,

            "status": record.status

        })

    return result

def employee_attendance(

    db,

    employee_id

):

    attendance = db.query(
        Attendance
    ).filter(
        Attendance.employee_id == employee_id
    ).all()

    result = []

    for record in attendance:
        result.append({
            "employee_id": record.employee_id,
            "employee_name": record.employee_name,
            "attendance_date": record.attendance_date.isoformat() if record.attendance_date else None,
            "check_in": record.check_in.strftime("%H:%M:%S") if record.check_in else None,
            "check_out": record.check_out.strftime("%H:%M:%S") if record.check_out else None,
            "working_hours": record.working_hours,
            "status": record.status,
        })

    return result