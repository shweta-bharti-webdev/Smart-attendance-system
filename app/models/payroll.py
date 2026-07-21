from sqlalchemy import Column, Integer, String, Float, Date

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
        nullable=False
    )


    month = Column(
        String,
        nullable=False
    )


    year = Column(
        Integer,
        nullable=False
    )


    basic_salary = Column(
        Float
    )


    present_days = Column(
        Integer,
        default=0
    )


    absent_days = Column(
        Integer,
        default=0
    )


    leave_days = Column(
        Integer,
        default=0
    )


    late_count = Column(
        Integer,
        default=0
    )


    overtime_hours = Column(
        Float,
        default=0
    )


    deductions = Column(
        Float,
        default=0
    )


    bonus = Column(
        Float,
        default=0
    )


    net_salary = Column(
        Float
    )


    generated_date = Column(
        Date
    )