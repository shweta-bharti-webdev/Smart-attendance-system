from sqlalchemy import Column, Integer, String
from app.database import Base


"""
why only class --- as everything in Python is based on objects.
class User is for python object and users is for database table.
"""
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password = Column(String, nullable=False)
    role = Column(String, default="employee")  # Added role column to differentiate between admin and employee
