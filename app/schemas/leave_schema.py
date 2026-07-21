from datetime import date

from pydantic import BaseModel


class LeaveCreate(BaseModel):

    employee_id: str

    leave_type: str

    start_date: date

    end_date: date

    reason: str


class LeaveResponse(BaseModel):

    id: int

    employee_id: str

    employee_name: str

    leave_type: str

    start_date: date

    end_date: date

    total_days: int

    status: str

    class Config:
        from_attributes = True