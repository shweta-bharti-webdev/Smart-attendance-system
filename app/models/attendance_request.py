from sqlalchemy import Column, Integer, String, Date, Time

from app.database import Base

class AttendanceRequest(Base):

    __tablename__ = "attendance_requests"

    id = Column(Integer, primary_key=True)

    employee_id = Column(String)

    attendance_date = Column(Date)

    requested_check_in = Column(Time)

    requested_check_out = Column(Time)

    reason = Column(String)

    status = Column(String, default="Pending")