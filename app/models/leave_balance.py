from sqlalchemy import Column, Integer, String
from app.database import Base

class LeaveBalance(Base):

    __tablename__ = "leave_balance"

    id = Column(Integer, primary_key=True)

    employee_id = Column(String, unique=True)

    casual_leave = Column(Integer, default=12)

    sick_leave = Column(Integer, default=10)

    earned_leave = Column(Integer, default=15)

    unpaid_leave = Column(Integer, default=0)