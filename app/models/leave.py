from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import Date
from sqlalchemy import DateTime

from datetime import datetime

from app.database import Base


class Leave(Base):

    __tablename__ = "leave"

    id = Column(Integer, primary_key=True)

    employee_id = Column(String)

    employee_name = Column(String)

    leave_type = Column(String)

    start_date = Column(Date)

    end_date = Column(Date)

    total_days = Column(Integer)

    reason = Column(String)

    status = Column(
        String,
        default="Pending"
    )

    applied_on = Column(
        DateTime,
        default=datetime.utcnow
    )

    approved_by = Column(String)

    remarks = Column(String)