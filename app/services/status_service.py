from datetime import datetime


def calculate_attendance(check_in_time, check_out_time, office):

    office_start = office.office_start_time
    office_end = office.office_end_time
    grace = office.grace_minutes

    # -------------------
    # Late Minutes
    # -------------------

    office_start_minutes = office_start.hour * 60 + office_start.minute
    checkin_minutes = check_in_time.hour * 60 + check_in_time.minute

    late_minutes = max(
        0,
        checkin_minutes - office_start_minutes - grace
    )

    # -------------------
    # Working Hours
    # -------------------

    checkin_datetime = datetime.combine(
        datetime.today(),
        check_in_time
    )

    checkout_datetime = datetime.combine(
        datetime.today(),
        check_out_time
    )

    working_hours = (
        checkout_datetime -
        checkin_datetime
    ).seconds / 3600

    # -------------------
    # Early Leave
    # -------------------

    office_end_minutes = office_end.hour * 60 + office_end.minute

    checkout_minutes = (
        check_out_time.hour * 60 +
        check_out_time.minute
    )

    early_leave = max(
        0,
        office_end_minutes - checkout_minutes
    )

    # -------------------
    # Overtime
    # -------------------

    overtime = max(
        0,
        checkout_minutes - office_end_minutes
    )

    # -------------------
    # Attendance Status
    # -------------------

    if working_hours < 4:

        status = "Absent"

    elif working_hours < 7:

        status = "Half Day"

    elif late_minutes > 0:

        status = "Late"

    else:

        status = "Present"

    return {

        "late_minutes": late_minutes,

        "working_hours": working_hours,

        "early_leave_minutes": early_leave,

        "overtime_minutes": overtime,

        "attendance_status": status

    }