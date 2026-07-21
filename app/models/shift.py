from sqlalchemy import Column, Integer, String, Time
from sqlalchemy.orm import relationship

from app.database import Base


class Shift(Base):

    __tablename__ = "shifts"

    id = Column(Integer, primary_key=True, index=True)

    shift_name = Column(String, unique=True)

    start_time = Column(Time)

    end_time = Column(Time)

    grace_minutes = Column(Integer, default=10)

    employees = relationship(
        "Employee",
        back_populates="shift"
    )