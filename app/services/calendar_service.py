from datetime import date
import calendar

from app.models.attendance import Attendance
from app.models.holiday import Holiday
from app.models.leave import Leave



def get_month_calendar(
    db,
    employee_id,
    year,
    month
):

    days = calendar.monthrange(
        year,
        month
    )[1]


    calendar_data = []


    for day in range(1, days + 1):

        current_date = date(
            year,
            month,
            day
        )


        status = "Absent"


        # ---------------------
        # Holiday Check
        # ---------------------

        holiday = db.query(
            Holiday
        ).filter(
            Holiday.holiday_date == current_date
        ).first()


        if holiday:

            status = "Holiday"


        # ---------------------
        # Attendance Check
        # ---------------------

        attendance = db.query(
            Attendance
        ).filter(
            Attendance.employee_id == employee_id,
            Attendance.attendance_date == current_date
        ).first()


        if attendance:

            status = attendance.attendance_status



        # ---------------------
        # Leave Check
        # ---------------------

        leave = db.query(
            Leave
        ).filter(
            Leave.employee_id == employee_id,
            Leave.start_date <= current_date,
            Leave.end_date >= current_date,
            Leave.status == "Approved"
        ).first()


        if leave:

            status = "Leave"



        calendar_data.append({

            "date": current_date,

            "status": status

        })


    return calendar_data