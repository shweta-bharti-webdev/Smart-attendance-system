from pydantic import BaseModel
from datetime import datetime


class PayrollResponse(BaseModel):

    employee_id: str

    month: int

    year: int

    basic_salary: float

    present_days: int

    late_days: int

    half_days: int

    absent_days: int

    deduction: float

    bonus: float

    net_salary: float

    generated_at: datetime

    class Config:
        from_attributes = True