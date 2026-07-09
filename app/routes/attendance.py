from fastapi import Depends
from fastapi import UploadFile
from fastapi import File
from fastapi import Form
from fastapi import HTTPException
from app.models.employee import Employee
from app.services.attendance_service import mark_attendance
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.attendance_service import check_out,mark_attendance
from fastapi import APIRouter

router = APIRouter(
    prefix="/attendance",
    tags=["Attendance"]
)
@router.post("/check-in")
async def check_in(

    employee_id: str = Form(...),

    latitude: float = Form(...),

    longitude: float = Form(...),

    image: UploadFile = File(...),

    db: Session = Depends(get_db)

):

    employee = db.query(Employee).filter(
        Employee.employee_id == employee_id
    ).first()

    if employee is None:

        raise HTTPException(
            status_code=404,
            detail="Employee Not Found"
        )

    image_path = f"temp_{employee_id}.jpg"

    with open(image_path, "wb") as file:

        file.write(
            await image.read()
        )

    success, message = mark_attendance(

        db,

        employee.employee_id,

        employee.full_name,

        image_path,

        latitude,

        longitude

    )

    if not success:

        raise HTTPException(

            status_code=400,

            detail=message

        )

    return {

        "message": message

    }


@router.post("/check-out")
def employee_check_out(
    employee_id: str = Form(...),
    db: Session = Depends(get_db)
):

    success, message = check_out(
        db,
        employee_id
    )

    if not success:
        raise HTTPException(
            status_code=400,
            detail=message
        )

    return {
        "message": message
    }