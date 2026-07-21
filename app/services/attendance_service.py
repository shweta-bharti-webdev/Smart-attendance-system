from datetime import date, datetime

from app.models.attendance import Attendance
from app.models.employee import Employee
from app.models.office_settings import OfficeSettings
from app.models.holiday import Holiday

from app.services.verification_service import verify_employee
from app.services.gps_service import verify_location
from app.services.performance_service import calculate_performance as calculate_employee_performance

from app.models.leave import Leave
from app.services.audit_service import create_audit_log

# --------------------------------------------------
# CHECK IN
# --------------------------------------------------
def mark_attendance(
    db,
    employee_id,
    employee_name,
    image_path,
    latitude,
    longitude
):

    # ---------------------------------
    # Holiday Check
    # ---------------------------------

    holiday = db.query(Holiday).filter(
        Holiday.holiday_date == date.today()
    ).first()

    if holiday:
        return False, "Today is a Holiday"

    # -----------------------------
    # Approved Leave Check
    # -----------------------------

    approved_leave = db.query(
        Leave
    ).filter(
        Leave.employee_id == employee_id,
        Leave.status == "Approved",
        Leave.start_date <= date.today(),
        Leave.end_date >= date.today()
    ).first()

    if approved_leave:

        attendance = Attendance(

        employee_id=employee_id,

        employee_name=employee_name,

        attendance_date=date.today(),

        attendance_status="Leave",

        is_present=False,

        remarks="Approved Leave",

        gps_verified=False,

        face_verified=False,

        working_hours=0,

        late_minutes=0,

        early_leave_minutes=0,

        overtime_minutes=0

    )

        db.add(attendance)

        db.commit()

        create_audit_log(

        db,

        employee_id,

        "Employee",

        "Check In",

        "Attendance",

        "Attendance Marked"

        )

        db.refresh(attendance)

        return True, "Leave Marked Successfully"

    # ---------------------------------
    # Face Verification
    # ---------------------------------

    face_verified = verify_employee(
        employee_id,
        image_path
    )

    if not face_verified:
        return False, "Face Verification Failed"

    # ---------------------------------
    # GPS Verification
    # ---------------------------------

    gps_verified = verify_location(
        latitude,
        longitude
    )

    if not gps_verified:
        return False, "Outside Office Area"

    # ---------------------------------
    # Already Checked In?
    # ---------------------------------

    already_present = (
        db.query(Attendance)
        .filter(
            Attendance.employee_id == employee_id,
            Attendance.attendance_date == date.today()
        )
        .first()
    )

    if already_present:
        return False, "Attendance Already Marked"

    # ---------------------------------
    # Get Employee
    # ---------------------------------

    employee = (
        db.query(Employee)
        .filter(Employee.employee_id == employee_id)
        .first()
    )

    if employee is None:
        return False, "Employee not found"

    # ---------------------------------
    # Shift / Office Timing
    # ---------------------------------

    shift = employee.shift

    if shift:

        office_start = shift.start_time
        grace_minutes = shift.grace_minutes

    else:

        office = db.query(OfficeSettings).first()

        if office is None:
            return False, "Office Settings not configured."

        office_start = office.office_start_time
        grace_minutes = office.grace_minutes

    # ---------------------------------
    # Late Minutes
    # ---------------------------------

    current_time = datetime.now().time()

    office_datetime = datetime.combine(
        date.today(),
        office_start
    )

    current_datetime = datetime.combine(
        date.today(),
        current_time
    )

    late_minutes = max(
        0,
        int(
            (current_datetime - office_datetime).total_seconds() / 60
        ) - grace_minutes
    )

    # ---------------------------------
    # Attendance Status
    # ---------------------------------

    if late_minutes == 0:
        attendance_status = "Present"

    elif late_minutes <= 30:
        attendance_status = "Late"

    else:
        attendance_status = "Half Day"

    # ---------------------------------
    # Save Attendance
    # ---------------------------------

    attendance = Attendance(

        employee_id=employee_id,

        employee_name=employee_name,

        attendance_date=date.today(),

        check_in=current_time,

        latitude=latitude,

        longitude=longitude,

        gps_verified=gps_verified,

        face_verified=face_verified,

        working_hours=0,

        late_minutes=late_minutes,

        early_leave_minutes=0,

        overtime_minutes=0,

        attendance_status=attendance_status,

        remarks=None,

        is_present=True

    )

    db.add(attendance)
    db.commit()
    db.refresh(attendance)

    calculate_employee_performance(
    db,
    employee_id
)

    return True, "Attendance Marked Successfully"


# --------------------------------------------------
# CHECK OUT
# --------------------------------------------------

def check_out(
    db,
    employee_id
):

    attendance = (
        db.query(Attendance)
        .filter(
            Attendance.employee_id == employee_id,
            Attendance.attendance_date == date.today()
        )
        .first()
    )

    if attendance is None:
        return False, "Check-In Not Found"

    if attendance.check_out is not None:
        return False, "Already Checked Out"

    # ---------------------------------
    # Employee
    # ---------------------------------

    employee = (
        db.query(Employee)
        .filter(Employee.employee_id == employee_id)
        .first()
    )

    if employee is None:
        return False, "Employee not found"

    # ---------------------------------
    # Shift / Office Timing
    # ---------------------------------

    shift = employee.shift

    if shift:

        office_end = shift.end_time

    else:

        office = db.query(OfficeSettings).first()

        if office is None:
            return False, "Office Settings not configured."

        office_end = office.office_end_time

    # ---------------------------------
    # Check Out Time
    # ---------------------------------

    attendance.check_out = datetime.now().time()

    check_in_datetime = datetime.combine(
        date.today(),
        attendance.check_in
    )

    check_out_datetime = datetime.combine(
        date.today(),
        attendance.check_out
    )

    office_end_datetime = datetime.combine(
        date.today(),
        office_end
    )

    # ---------------------------------
    # Working Hours
    # ---------------------------------

    working_hours = (
        check_out_datetime - check_in_datetime
    ).total_seconds() / 3600

    # ---------------------------------
    # Early Leave
    # ---------------------------------

    early_leave_minutes = max(
        0,
        int(
            (office_end_datetime - check_out_datetime).total_seconds() / 60
        )
    )

    # ---------------------------------
    # Overtime
    # ---------------------------------

    overtime_minutes = max(
        0,
        int(
            (check_out_datetime - office_end_datetime).total_seconds() / 60
        )
    )

    # ---------------------------------
    # Save
    # ---------------------------------

    attendance.working_hours = round(working_hours, 2)

    attendance.early_leave_minutes = early_leave_minutes

    attendance.overtime_minutes = overtime_minutes

    db.commit()
    
    create_audit_log(

    db,

    employee_id,

    "Employee",

    "Check Out",

    "Attendance",

    "Checked Out"

    )

    db.refresh(attendance)
    calculate_employee_performance(
    db,
    employee_id
)

    return True, "Check-Out Successful"