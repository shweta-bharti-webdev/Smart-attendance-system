from fastapi import APIRouter, Depends, HTTPException

from sqlalchemy.orm import Session

from app.database import get_db

from app.services.employee_dashboard_service import (
    get_employee_dashboard
)


router = APIRouter(

    prefix="/employee-dashboard",

    tags=["Employee Dashboard"]

)



@router.get("/{employee_id}")
def dashboard(

    employee_id:str,

    db:Session=Depends(get_db)

):


    result = get_employee_dashboard(
        db,
        employee_id
    )


    if result is None:

        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )


    return result