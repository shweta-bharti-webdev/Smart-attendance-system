from sqlalchemy import Column, Integer, String, Float, Boolean
from app.database import Base


class Employee(Base):
    __tablename__ = "employees"

    id = Column(Integer, primary_key=True, index=True)

    employee_id = Column(String, unique=True, index=True)

    full_name = Column(String, nullable=False)

    email = Column(String, unique=True, nullable=False)

    phone = Column(String)

    department = Column(String)

    designation = Column(String)

    salary = Column(Float)

    password = Column(String, nullable=False)

    is_first_login = Column(Boolean, default=True)

    face_registered = Column(Boolean, default=False)

    face_image_path = Column(String, nullable=True)

    is_active = Column(Boolean, default=True)