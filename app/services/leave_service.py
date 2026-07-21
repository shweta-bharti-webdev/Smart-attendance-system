from sqlalchemy.orm import Session

from app.models.leave import Leave
from app.models.employee import Employee
from app.models.leave_balance import LeaveBalance
from app.services.notification_service import create_notification
from app.services.audit_service import create_audit_log

# ------------------------------------
# Apply Leave
# ------------------------------------

def apply_leave(db: Session, leave_data):

    employee = db.query(Employee).filter(
        Employee.employee_id == leave_data.employee_id
    ).first()

    if employee is None:
        return None, "Employee not found"

    total_days = (
        leave_data.end_date -
        leave_data.start_date
    ).days + 1

    new_leave = Leave(

        employee_id=employee.employee_id,

        employee_name=employee.full_name,

        leave_type=leave_data.leave_type,

        start_date=leave_data.start_date,

        end_date=leave_data.end_date,

        total_days=total_days,

        reason=leave_data.reason

    )

    db.add(new_leave)
    db.commit()
    db.refresh(new_leave)

    return new_leave, None


# ------------------------------------
# Approve Leave
# ------------------------------------

def approve_leave(
    db: Session,
    leave_id: int,
    admin_name: str
):

    leave = db.query(Leave).filter(
        Leave.id == leave_id
    ).first()

    if leave is None:
        return None, "Leave not found"

    # Approve Leave
    leave.status = "Approved"

    create_audit_log(

    db,

    "ADMIN",

    "Admin",

    "Approve",

    "Leave",

    f"Approved Leave #{leave.id}"

    )

    create_notification(

    db,

    leave.employee_id,

    "Leave Approved",

    "Your leave request has been approved.",

    "Leave"

    )

    leave.approved_by = admin_name

    # ------------------------------------
    # Deduct Leave Balance
    # ------------------------------------

    balance = db.query(
        LeaveBalance
    ).filter(
        LeaveBalance.employee_id == leave.employee_id
    ).first()

    if balance:

        if leave.leave_type == "Casual":

            balance.casual_leave -= leave.total_days

        elif leave.leave_type == "Sick":

            balance.sick_leave -= leave.total_days

        elif leave.leave_type == "Earned":

            balance.earned_leave -= leave.total_days

        else:

            balance.unpaid_leave += leave.total_days

    db.commit()
    db.refresh(leave)

    return leave, None


# ------------------------------------
# Reject Leave
# ------------------------------------

def reject_leave(
    db: Session,
    leave_id: int,
    admin_name: str,
    remarks: str
):

    leave = db.query(Leave).filter(
        Leave.id == leave_id
    ).first()

    if leave is None:
        return None, "Leave not found"

    leave.status = "Rejected"
    
    create_audit_log(

    db,

    "ADMIN",

    "Admin",

    "Reject",

    "Leave",

    f"Rejected Leave #{leave.id}"

    )
    
    create_notification(

    db,

    leave.employee_id,

    "Leave Rejected",

    "Your leave request has been rejected.",

    "Leave"

    )

    leave.approved_by = admin_name
    leave.remarks = remarks

    db.commit()
    db.refresh(leave)

    return leave, None


# ------------------------------------
# Employee Leave History
# ------------------------------------

def employee_leave_history(
    db: Session,
    employee_id: str
):

    return db.query(Leave).filter(
        Leave.employee_id == employee_id
    ).all()


# ------------------------------------
# All Leave Requests
# ------------------------------------

def all_leave_requests(
    db: Session
):

    return db.query(Leave).order_by(
        Leave.applied_on.desc()
    ).all()


# ------------------------------------
# Pending Leave Requests
# ------------------------------------

def pending_leave_requests(
    db: Session
):

    return db.query(Leave).filter(
        Leave.status == "Pending"
    ).order_by(
        Leave.applied_on.desc()
    ).all()


# ------------------------------------
# Leave Balance
# ------------------------------------

def get_leave_balance(
    db: Session,
    employee_id: str
):

    return db.query(
        LeaveBalance
    ).filter(
        LeaveBalance.employee_id == employee_id
    ).first()