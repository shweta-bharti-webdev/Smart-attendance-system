from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import Float
from sqlalchemy import DateTime

from datetime import datetime

from app.database import Base


class Payroll(Base):

    __tablename__ = "payrolls"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    employee_id = Column(
        String,
        index=True
    )

    month = Column(
        Integer
    )

    year = Column(
        Integer
    )

    basic_salary = Column(
        Float
    )

    present_days = Column(
        Integer
    )

    late_days = Column(
        Integer
    )

    half_days = Column(
        Integer
    )

    absent_days = Column(
        Integer
    )

    deduction = Column(
        Float
    )

    bonus = Column(
        Float,
        default=0
    )

    net_salary = Column(
        Float
    )

    generated_at = Column(
        DateTime,
        default=datetime.utcnow
    )