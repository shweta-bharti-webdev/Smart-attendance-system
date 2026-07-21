from typing import List

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.employee import Employee
from app.schemas import employee
from app.schemas.employee import EmployeeCreate, EmployeeResponse, EmployeeUpdate
from app.schemas.login import ChangePassword, EmployeeLogin
from app.services.employee_service import (
    change_password,
    create_employee,
    employee_login,
)
from app.services.face_service import save_employee_face
from fastapi import UploadFile, File
from app.services.profile_photo_service import save_profile_photo

router = APIRouter(
    prefix="/employee",
    tags=["Employee"]
)


# ----------------------------------
# Create Employee
# ----------------------------------
@router.post("/create")
def create_new_employee(
    employee: EmployeeCreate,
    db: Session = Depends(get_db)
):

    result, error = create_employee(
        db,
        employee
    )

    if error:
        raise HTTPException(
            status_code=400,
            detail=error
        )

    return {
        "message": "Employee Created Successfully",
        "employee_id": result["employee"].employee_id,
        "temporary_password": result["temporary_password"]
    }


# ----------------------------------
# Get All Employees
# ----------------------------------
@router.get("/all", response_model=List[EmployeeResponse])
def get_all_employees(
    db: Session = Depends(get_db)
):

    employees = db.query(Employee).all()

    return employees


# ----------------------------------
# Get Employee By ID
# ----------------------------------
@router.get("/{employee_id}", response_model=EmployeeResponse)
def get_employee(
    employee_id: str,
    db: Session = Depends(get_db)
):

    employee = (
        db.query(Employee)
        .filter(
            Employee.employee_id == employee_id
        )
        .first()
    )

    if not employee:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    return employee

# ----------------------------------
# Update Employee
# ----------------------------------

@router.put("/update/{employee_id}")
def update_employee(
    employee_id: str,
    employee_data: EmployeeUpdate,
    db: Session = Depends(get_db)
):

    employee = (
        db.query(Employee)
        .filter(Employee.employee_id == employee_id)
        .first()
    )

    if not employee:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    update_data = employee_data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(employee, key, value)

    db.commit()
    db.refresh(employee)

    return {
        "message": "Employee Updated Successfully",
        "employee": EmployeeResponse.model_validate(employee)
    }

# ----------------------------------
# Delete Employee
# ----------------------------------

@router.delete("/delete/{employee_id}")
def delete_employee(
    employee_id: str,
    db: Session =Depends(get_db)
):

    employee = (
        db.query(Employee)
        .filter(Employee.employee_id == employee_id)
        .first()
    )

    if not employee:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    db.delete(employee)
    db.commit()

    return {
        "message": "Employee Deleted Successfully"
    }

@router.post("/login")
def login(
    login_data: EmployeeLogin,
    db: Session = Depends(get_db)
):

    result, error = employee_login(
        db,
        login_data
    )

    if error:
        raise HTTPException(
            status_code=400,
            detail=error
        )

    return result

@router.post("/change-password")
def employee_change_password(
    password_data: ChangePassword,
    db: Session = Depends(get_db)
):

    result, error = change_password(
        db,
        password_data
    )

    if error:
        raise HTTPException(
            status_code=400,
            detail=error
        )

    return result

@router.post("/register-face/{employee_id}")
def register_face(
    employee_id: str,
    images: List[UploadFile] = File(...),
    db: Session = Depends(get_db)
):

    employee = (
        db.query(Employee)
        .filter(Employee.employee_id == employee_id)
        .first()
    )

    if not employee:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    if len(images) != 5:
        raise HTTPException(
            status_code=400,
            detail="Please upload exactly 5 images."
        )

    saved_paths = []

    for image in images:

        path = save_employee_face(
            employee_id,
            image
        )

        saved_paths.append(path)

    employee.face_image_path = f"storage/faces/{employee_id}"

    from app.services.embedding_service import create_employee_embedding

    success = create_employee_embedding(employee_id)
    #print(employee.face_embedding)
    if not success:
        raise HTTPException(
            status_code=400,
            detail="No valid face detected."
        )

    employee.face_registered = True

    db.commit()
    db.refresh(employee)
   # print(employee.face_embedding)

    return {
        "message": "Face images uploaded successfully",
        "saved_images": saved_paths
    }

@router.post("/upload-profile-photo/{employee_id}")
def upload_profile_photo(
    employee_id: str,
    image: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    employee = db.query(Employee).filter(
        Employee.employee_id == employee_id
    ).first()

    if employee is None:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    path = save_profile_photo(
        employee_id,
        image
    )

    employee.profile_photo = path

    db.commit()

    return {
        "message": "Profile Photo Uploaded Successfully",
        "path": path
    }

@router.put("/assign-shift/{employee_id}")
def assign_shift(
    employee_id: str,
    shift_id: int,
    db: Session = Depends(get_db)
):

    employee = db.query(Employee).filter(
        Employee.employee_id == employee_id
    ).first()

    if employee is None:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    employee.shift_id = shift_id

    db.commit()

    return {
        "message": "Shift Assigned Successfully"
    }