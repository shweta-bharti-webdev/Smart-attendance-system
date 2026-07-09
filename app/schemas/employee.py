from pydantic import BaseModel, EmailStr
from typing import Optional


# -----------------------------
# Create Employee
# -----------------------------
class EmployeeCreate(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    department: str
    designation: str
    salary: float


# -----------------------------
# Update Employee
# -----------------------------
class EmployeeUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    salary: Optional[float] = None
    is_active: Optional[bool] = None


# -----------------------------
# Response
# -----------------------------
class EmployeeResponse(BaseModel):
    id: int
    employee_id: str
    full_name: str
    email: EmailStr
    phone: str
    department: str
    designation: str
    salary: float
    face_registered: bool
    is_active: bool

    class Config:
        from_attributes = True