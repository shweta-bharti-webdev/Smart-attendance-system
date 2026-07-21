from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Boolean,
    Date,
    DateTime,
    ForeignKey
)

from sqlalchemy.orm import relationship

from app.database import Base
from sqlalchemy import ForeignKey
from sqlalchemy.orm import relationship

class Employee(Base):

    __tablename__ = "employees"

    id = Column(Integer, primary_key=True, index=True)

    employee_id = Column(
        String,
        unique=True,
        nullable=False,
        index=True
    )

    full_name = Column(
        String,
        nullable=False
    )

    email = Column(
        String,
        unique=True,
        nullable=False
    )

    phone = Column(
        String,
        unique=True,
        nullable=True
    )

    gender = Column(String)

    dob = Column(Date)

    blood_group = Column(String)

    address = Column(String)

    emergency_contact = Column(String)

    department_id = Column(
        Integer,
        ForeignKey("departments.id"),
        nullable=False
    )

    designation = Column(
        String,
        nullable=False
    )

    joining_date = Column(Date)

    salary = Column(
        Float,
        nullable=False
    )

    password = Column(
        String,
        nullable=False
    )

    profile_photo = Column(String)

    face_registered = Column(
        Boolean,
        default=False
    )

    face_image_path = Column(String)

    is_first_login = Column(
        Boolean,
        default=True
    )

    is_active = Column(
        Boolean,
        default=True
    )

    department = relationship(
        "Department",
        back_populates="employees"
    )

    shift_id = Column(
        Integer,
        ForeignKey("shifts.id"),
        nullable=True
    )

    shift = relationship(
        "Shift",
        back_populates="employees"
    )

    performance_score = Column(Float, default=100)

    present_days = Column(Integer, default=0)

    absent_days = Column(Integer, default=0)

    late_count = Column(Integer, default=0)

    leave_count = Column(Integer, default=0)

    average_working_hours = Column(Float, default=0)