from datetime import date
from datetime import datetime

from app.models.attendance import Attendance

from app.schemas import attendance
from app.services.verification_service import verify_employee
from app.services.gps_service import verify_location
from datetime import datetime, date
from app.services.status_service import (
    check_in_status,
    check_out_status
)
from app.services.gps_service import verify_location


def mark_attendance(
    db,
    employee_id,
    employee_name,
    image_path,
    latitude,
    longitude
):

    if not verify_employee(
        employee_id,
        image_path
    ):
        return False, "Face Verification Failed"

    if not verify_location(
        latitude,
        longitude
    ):
        return False, "Outside Office Area"

    already_present = db.query(
        Attendance
    ).filter(
        Attendance.employee_id == employee_id,
        Attendance.attendance_date == date.today()
    ).first()

    if already_present:

        return False, "Attendance Already Marked"


    if not verify_location(latitude, longitude):
        return False, "You are outside office premises."
    
    attendance = Attendance(

        employee_id=employee_id,

        employee_name=employee_name,

        attendance_date=date.today(),

        check_in=datetime.now().time(),

        latitude=latitude,

        longitude=longitude,

        status=check_in_status(datetime.now().time()),

        working_hours=0,

        is_present=True

    )

    db.add(attendance)

    db.commit()

    db.refresh(attendance)

    return True, "Attendance Marked Successfully"

def check_out(
    db,
    employee_id
):

    attendance = db.query(
        Attendance
    ).filter(
        Attendance.employee_id == employee_id,
        Attendance.attendance_date == date.today()
    ).first()

    if attendance is None:

        return False, "Check-In Not Found"

    if attendance.check_out is not None:

        return False, "Already Checked Out"

    attendance.check_out = datetime.now().time()

    check_in_datetime = datetime.combine(
        date.today(),
        attendance.check_in
    )

    check_out_datetime = datetime.combine(
        date.today(),
        attendance.check_out
    )

    total_hours = (

        check_out_datetime -

        check_in_datetime

    ).seconds / 3600
    

    attendance.working_hours = total_hours

    attendance.status = check_out_status(
        total_hours
    )

    db.commit()

    return True, "Check-Out Successful"

