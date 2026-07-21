from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.attendance_request_schema import (
    AttendanceRequestCreate,
    AttendanceRequestResponse,
    AttendanceRequestList,
    AdminDecision
)

from app.services.attendance_request_service import (
    create_request,
    get_all_requests,
    approve_request,
    reject_request
)
router = APIRouter(
    prefix="/attendance-request",
    tags=["Attendance Request"]
)


@router.post(
    "/apply",
    response_model=AttendanceRequestResponse
)
def apply_request(
    request: AttendanceRequestCreate,
    db: Session = Depends(get_db)
):

    result, error = create_request(
        db,
        request
    )

    if error:
        raise HTTPException(
            status_code=400,
            detail=error
        )

    return result

# ---------------------------------------
# View All Requests
# ---------------------------------------

@router.get(
    "/all",
    response_model=list[AttendanceRequestList]
)
def all_requests(
    db: Session = Depends(get_db)
):

    return get_all_requests(db)


# ---------------------------------------
# Approve
# ---------------------------------------

@router.put("/approve/{request_id}")
def approve(
    request_id: int,
    decision: AdminDecision,
    db: Session = Depends(get_db)
):

    result, error = approve_request(
        db,
        request_id,
        decision.remarks
    )

    if error:
        raise HTTPException(
            status_code=400,
            detail=error
        )

    return {
        "message": "Attendance Request Approved"
    }


# ---------------------------------------
# Reject
# ---------------------------------------

@router.put("/reject/{request_id}")
def reject(
    request_id: int,
    decision: AdminDecision,
    db: Session = Depends(get_db)
):

    result, error = reject_request(
        db,
        request_id,
        decision.remarks
    )

    if error:
        raise HTTPException(
            status_code=400,
            detail=error
        )

    return {
        "message": "Attendance Request Rejected"
    }