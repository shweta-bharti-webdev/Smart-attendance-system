from datetime import time

from pydantic import BaseModel


class OfficeSettingsCreate(BaseModel):

    office_name: str

    office_latitude: float

    office_longitude: float

    office_radius: int

    office_start_time: time

    office_end_time: time

    grace_minutes: int

    working_hours: float

    weekend: str


class OfficeSettingsResponse(BaseModel):

    id: int

    office_name: str

    office_latitude: float

    office_longitude: float

    office_radius: int

    office_start_time: time

    office_end_time: time

    grace_minutes: int

    working_hours: float

    weekend: str

    class Config:
        from_attributes = True