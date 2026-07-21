from datetime import time

from pydantic import BaseModel


class ShiftCreate(BaseModel):

    shift_name: str

    start_time: time

    end_time: time

    grace_minutes: int = 10


class ShiftResponse(ShiftCreate):

    id: int

    class Config:

        from_attributes = True