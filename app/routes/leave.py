from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db

from app.schemas.leave_schema import LeaveCreate

from app.services.leave_service import *

router = APIRouter(
    prefix="/leave",
    tags=["Leave"]
)


@router.post("/apply")
def apply_leave_api(
    leave: LeaveCreate,
    db: Session = Depends(get_db)
):

    result, error = apply_leave(
        db,
        leave
    )

    if error:
        raise HTTPException(
            status_code=400,
            detail=error
        )

    return result


@router.put("/approve/{leave_id}")
def approve_leave_api(
    leave_id: int,
    admin_name: str,
    db: Session = Depends(get_db)
):

    result, error = approve_leave(
        db,
        leave_id,
        admin_name
    )

    if error:
        raise HTTPException(
            status_code=400,
            detail=error
        )

    return {
        "message": "Leave Approved"
    }


@router.put("/reject/{leave_id}")
def reject_leave_api(
    leave_id: int,
    admin_name: str,
    remarks: str,
    db: Session = Depends(get_db)
):

    result, error = reject_leave(
        db,
        leave_id,
        admin_name,
        remarks
    )

    if error:
        raise HTTPException(
            status_code=400,
            detail=error
        )

    return {
        "message": "Leave Rejected"
    }


@router.get("/employee/{employee_id}")
def employee_history(
    employee_id: str,
    db: Session = Depends(get_db)
):

    return employee_leave_history(
        db,
        employee_id
    )


@router.get("/pending")
def pending_requests(
    db: Session = Depends(get_db)
):

    from app.services.leave_service import pending_leave_requests
    return pending_leave_requests(db)

@router.get("/all")
def all_requests(
    db: Session = Depends(get_db)
):

    return all_leave_requests(db)

@router.get("/balance/{employee_id}")
def balance(
    employee_id:str,
    db:Session=Depends(get_db)
):

    return get_leave_balance(
        db,
        employee_id
    )