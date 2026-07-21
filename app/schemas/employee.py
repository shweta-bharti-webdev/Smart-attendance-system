from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date


class EmployeeCreate(BaseModel):

    full_name: str

    email: EmailStr

    phone: Optional[str] = None

    gender: str

    dob: date

    blood_group: str

    address: str

    emergency_contact: str

    department_id: int

    designation: str

    joining_date: date

    salary: float


# -----------------------------
# Update Employee
# -----------------------------
class EmployeeUpdate(BaseModel):

    full_name: Optional[str] = None

    phone: Optional[str] = None

    gender: Optional[str] = None

    dob: Optional[date] = None

    blood_group: Optional[str] = None

    address: Optional[str] = None

    emergency_contact: Optional[str] = None

    department_id: Optional[int] = None

    designation: Optional[str] = None

    joining_date: Optional[date] = None

    salary: Optional[float] = None

    is_active: Optional[bool] = None


# -----------------------------
# Employee Response
# -----------------------------
class EmployeeResponse(BaseModel):

    id: int

    employee_id: str

    full_name: str

    email: EmailStr

    phone: Optional[str] = None

    gender: Optional[str] = None

    dob: Optional[date] = None

    blood_group: Optional[str] = None

    address: Optional[str] = None

    emergency_contact: Optional[str] = None

    department_id: int

    designation: str

    joining_date: Optional[date] = None

    salary: float

    face_registered: bool

    is_active: bool

    class Config:
        from_attributes = True