from datetime import date, time
from typing import Optional

from pydantic import BaseModel


class AttendanceRequestCreate(BaseModel):

    employee_id: str

    attendance_date: date

    requested_check_in: Optional[time] = None

    requested_check_out: Optional[time] = None

    reason: str


class AttendanceRequestResponse(BaseModel):

    id: int

    employee_id: str

    employee_name: str

    attendance_date: date

    requested_check_in: Optional[time]

    requested_check_out: Optional[time]

    reason: str

    status: str

    admin_remarks: Optional[str]

    class Config:
        from_attributes = True


class AdminDecision(BaseModel):

    remarks: str


class AttendanceRequestList(BaseModel):

    id: int

    employee_id: str

    employee_name: str

    attendance_date: date

    status: str

    reason: str

    class Config:
        from_attributes = True