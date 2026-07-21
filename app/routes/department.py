from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.department import Department
from app.schemas.department_schema import (
    DepartmentCreate,
    DepartmentResponse
)
from app.services.audit_service import create_audit_log
router = APIRouter(
    prefix="/department",
    tags=["Department"]
)


# Create Department
@router.post(
    "/create",
    response_model=DepartmentResponse
)
def create_department(
    department: DepartmentCreate,
    db: Session = Depends(get_db)
):

    existing = db.query(Department).filter(
        Department.department_name == department.department_name
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Department already exists"
        )

    new_department = Department(
        department_name=department.department_name,
        department_code=department.department_code,
        description=department.description
    )
        
    db.add(new_department)
    db.commit()
    db.refresh(new_department)

    create_audit_log(
        db,
        "ADMIN",
        "Admin",
        "Create",
        "Department",
        f"Department '{new_department.department_name}' created."
    )
    return new_department


# View All Departments
@router.get(
    "/all",
    response_model=list[DepartmentResponse]
)
def get_departments(
    db: Session = Depends(get_db)
):

    return db.query(Department).all()


# Get Department By ID
@router.get(
    "/{department_id}",
    response_model=DepartmentResponse
)
def get_department(
    department_id: int,
    db: Session = Depends(get_db)
):

    department = db.query(Department).filter(
        Department.id == department_id
    ).first()

    if not department:
        raise HTTPException(
            status_code=404,
            detail="Department not found"
        )

    return department