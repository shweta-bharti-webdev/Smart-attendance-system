from sqlalchemy.orm import Session

from app.models.employee import Employee
from app.models.attendance import Attendance
from app.models.attendance_request import AttendanceRequest
from app.services.notification_service import create_notification

# ---------------------------------------------------
# Employee Apply
# ---------------------------------------------------

def create_request(db: Session, request_data):

    employee = db.query(Employee).filter(
        Employee.employee_id == request_data.employee_id
    ).first()

    if employee is None:
        return None, "Employee not found"

    request = AttendanceRequest(
        employee_id=employee.employee_id,
        employee_name=employee.full_name,
        attendance_date=request_data.attendance_date,
        requested_check_in=request_data.requested_check_in,
        requested_check_out=request_data.requested_check_out,
        reason=request_data.reason
    )

    db.add(request)
    db.commit()
    db.refresh(request)

    return request, None


# ---------------------------------------------------
# View All Requests
# ---------------------------------------------------

def get_all_requests(db: Session):

    return db.query(
        AttendanceRequest
    ).order_by(
        AttendanceRequest.id.desc()
    ).all()


# ---------------------------------------------------
# Approve Request
# ---------------------------------------------------

def approve_request(
    db: Session,
    request_id: int,
    remarks: str
):

    request = db.query(
        AttendanceRequest
    ).filter(
        AttendanceRequest.id == request_id
    ).first()

    if request is None:
        return None, "Request not found"

    attendance = db.query(
        Attendance
    ).filter(
        Attendance.employee_id == request.employee_id,
        Attendance.attendance_date == request.attendance_date
    ).first()

    if attendance is None:

        attendance = Attendance(
            employee_id=request.employee_id,
            employee_name=request.employee_name,
            attendance_date=request.attendance_date
        )

        db.add(attendance)

    attendance.check_in = request.requested_check_in
    attendance.check_out = request.requested_check_out

    attendance.is_present = True

    attendance.attendance_status = "Present"

    request.status = "Approved"

    create_notification(

    db,

    request.employee_id,

    "Attendance Approved",

    "Attendance correction request approved.",

    "Attendance"

    )

    request.admin_remarks = remarks

    db.commit()

    return request, None


# ---------------------------------------------------
# Reject Request
# ---------------------------------------------------

def reject_request(
    db: Session,
    request_id: int,
    remarks: str
):

    request = db.query(
        AttendanceRequest
    ).filter(
        AttendanceRequest.id == request_id
    ).first()

    if request is None:
        return None, "Request not found"

    request.status = "Rejected"

    create_notification(

    db,

    request.employee_id,

    "Attendance Rejected",

    "Attendance correction request rejected.",

    "Attendance"

    )

    request.admin_remarks = remarks

    db.commit()

    return request, None