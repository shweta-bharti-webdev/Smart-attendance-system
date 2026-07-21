from sqlalchemy import Column, Integer, String, Date, Time, Float, Boolean

from app.database import Base


class Attendance(Base):

    __tablename__ = "attendance"

    id = Column(Integer, primary_key=True, index=True)

    employee_id = Column(String)

    employee_name = Column(String)

    attendance_date = Column(Date)

    check_in = Column(Time)

    check_out = Column(Time)

    latitude = Column(Float)

    longitude = Column(Float)

    gps_verified = Column(Boolean, default=False)

    face_verified = Column(Boolean, default=False)

    working_hours = Column(Float, default=0)

    late_minutes = Column(Integer, default=0)

    early_leave_minutes = Column(Integer, default=0)

    overtime_minutes = Column(Integer, default=0)

    attendance_status = Column(String)

    remarks = Column(String, nullable=True)

    is_present = Column(Boolean, default=True)