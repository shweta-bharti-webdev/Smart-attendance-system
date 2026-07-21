from datetime import date

from pydantic import BaseModel


class HolidayCreate(BaseModel):

    holiday_name: str

    holiday_date: date

    description: str


class HolidayResponse(BaseModel):

    id: int

    holiday_name: str

    holiday_date: date

    description: str

    class Config:
        from_attributes = True