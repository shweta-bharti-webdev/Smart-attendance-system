from sqlalchemy import Column, Integer, String
from app.database import Base


class Company(Base):
    __tablename__ = "company"

    id = Column(Integer, primary_key=True, index=True)

    company_name = Column(String, nullable=False)
    company_email = Column(String)
    company_phone = Column(String)
    company_address = Column(String)
    company_logo = Column(String)
    gst_number = Column(String)
    website = Column(String)

    timezone = Column(String, default="Asia/Kolkata")