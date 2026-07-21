from pydantic import BaseModel
from typing import Optional


class CompanyCreate(BaseModel):
    company_name: str
    company_email: Optional[str] = None
    company_phone: Optional[str] = None
    company_address: Optional[str] = None
    company_logo: Optional[str] = None
    gst_number: Optional[str] = None
    website: Optional[str] = None
    timezone: Optional[str] = "Asia/Kolkata"


class CompanyResponse(CompanyCreate):
    id: int

    class Config:
        from_attributes = True