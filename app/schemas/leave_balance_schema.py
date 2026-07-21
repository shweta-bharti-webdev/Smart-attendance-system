from pydantic import BaseModel

class LeaveBalanceResponse(BaseModel):

    employee_id: str

    casual_leave: int

    sick_leave: int

    earned_leave: int

    unpaid_leave: int

    class Config:
        from_attributes = True