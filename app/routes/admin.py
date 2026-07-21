from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.admin import Admin
from app.schemas.admin import AdminRegister, AdminLogin
from app.services.auth import  (
    hash_password,
    verify_password,
    create_access_token
)
from app.services.admin_dashboard_service import employee_attendance, get_dashboard, attendance_list
from app.services.dashboard_service import get_dashboard_summary as admin_dashboard

router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)


# -----------------------------
# Register Admin (Only Once)
# -----------------------------
@router.post("/register")
def register_admin(
    admin: AdminRegister,
    db: Session = Depends(get_db)
):

    existing_admin = db.query(Admin).first()

    if existing_admin:
        raise HTTPException(
            status_code=400,
            detail="Admin already exists. Please login."
        )

    new_admin = Admin(
        full_name=admin.full_name,
        email=admin.email,
        password=hash_password(admin.password)
    )

    db.add(new_admin)
    db.commit()
    db.refresh(new_admin)

    return {
        "message": "Admin registered successfully"
    }


# -----------------------------
# Admin Login
# -----------------------------
@router.post("/login")
def login_admin(
    admin: AdminLogin,
    db: Session = Depends(get_db)
):

    existing_admin = (
        db.query(Admin)
        .filter(Admin.email == admin.email)
        .first()
    )

    if not existing_admin:
        raise HTTPException(
            status_code=401,
            detail="Invalid Email"
        )

    if not verify_password(
        admin.password,
        existing_admin.password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid Password"
        )

    token = create_access_token(
        {
            "sub": existing_admin.email
        }
    )

    return {
        "access_token": token,
        "token_type": "bearer"
    }

@router.get("/dashboard")
def dashboard(

    db: Session = Depends(get_db)

):

    return get_dashboard(db)


@router.get("/attendance-list")
def get_attendance(

    db: Session = Depends(get_db)

):

    return attendance_list(db)

@router.get("/employee-attendance/{employee_id}")
def employee_history(

    employee_id: str,

    db: Session = Depends(get_db)

):

    return employee_attendance(

        db,

        employee_id

    )
