from datetime import date

from sqlalchemy import func

from app.models.employee import Employee
from app.models.attendance import Attendance
from app.models.payroll import Payroll



def get_employee_dashboard(
    db,
    employee_id
):

    employee = db.query(
        Employee
    ).filter(
        Employee.employee_id == employee_id
    ).first()


    if not employee:
        return None



    attendance = db.query(
        Attendance
    ).filter(
        Attendance.employee_id == employee_id
    ).all()



    present_days = db.query(
        Attendance
    ).filter(
        Attendance.employee_id == employee_id,
        Attendance.is_present == True
    ).count()



    absent_days = db.query(
        Attendance
    ).filter(
        Attendance.employee_id == employee_id,
        Attendance.attendance_status=="Absent"
    ).count()



    late_count = db.query(
        Attendance
    ).filter(
        Attendance.employee_id == employee_id,
        Attendance.late_minutes > 0
    ).count()



    avg_hours = db.query(
        func.avg(
            Attendance.working_hours
        )
    ).filter(
        Attendance.employee_id == employee_id
    ).scalar()



    if avg_hours is None:
        avg_hours = 0



    latest_payroll = db.query(
        Payroll
    ).filter(
        Payroll.employee_id == employee_id
    ).order_by(
        Payroll.id.desc()
    ).first()



    return {


        "employee":{

            "id":employee.employee_id,

            "name":employee.full_name,

            "email":employee.email,

            "designation":employee.designation

        },


        "attendance":{

            "present_days":present_days,

            "absent_days":absent_days,

            "late_count":late_count,

            "average_working_hours":
                round(avg_hours,2)

        },


        "salary":{

            "last_salary":
                latest_payroll.net_salary
                if latest_payroll else 0

        }

    }