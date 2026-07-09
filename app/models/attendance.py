from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import Date
from sqlalchemy import Time
from sqlalchemy import Float
from sqlalchemy import Boolean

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

    status = Column(String)

    working_hours = Column(Float)

    is_present = Column(Boolean, default=True)