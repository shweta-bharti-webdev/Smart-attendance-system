from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.attendance import Attendance
from app.models.leave import Leave


def calculate_performance(
    db: Session,
    employee_id: str
):

    records = db.query(
        Attendance
    ).filter(
        Attendance.employee_id == employee_id
    ).all()

    if len(records) == 0:

        return {
            "score": 0
        }

    total_days = len(records)

    present = len([
        r for r in records
        if r.attendance_status == "Present"
    ])

    late = len([
        r for r in records
        if r.attendance_status == "Late"
    ])

    overtime = len([
        r for r in records
        if r.overtime_minutes > 0
    ])

    average_hours = db.query(
        func.avg(
            Attendance.working_hours
        )
    ).filter(
        Attendance.employee_id == employee_id
    ).scalar() or 0

    approved_leave = db.query(
        Leave
    ).filter(
        Leave.employee_id == employee_id,
        Leave.status == "Approved"
    ).count()

    attendance_score = (
        present / total_days
    ) * 40

    punctuality_score = max(
        0,
        20 - late
    )

    working_score = min(
        20,
        average_hours / 8 * 20
    )

    overtime_score = min(
        10,
        overtime
    )

    leave_score = max(
        0,
        10 - approved_leave
    )

    total_score = round(

        attendance_score +

        punctuality_score +

        working_score +

        overtime_score +

        leave_score,

        2

    )

    return {

        "attendance_score": round(attendance_score, 2),

        "punctuality_score": round(punctuality_score, 2),

        "working_hour_score": round(working_score, 2),

        "overtime_score": overtime_score,

        "leave_score": leave_score,

        "total_score": total_score

    }