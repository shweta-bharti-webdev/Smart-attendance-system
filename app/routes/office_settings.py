from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db

from app.models.office_settings import OfficeSettings

from app.schemas.office_settings_schema import (
    OfficeSettingsCreate,
    OfficeSettingsResponse
)

router = APIRouter(
    prefix="/office",
    tags=["Office Settings"]
)


@router.post(
    "/setup",
    response_model=OfficeSettingsResponse
)
def setup_office(
    office: OfficeSettingsCreate,
    db: Session = Depends(get_db)
):

    existing = db.query(
        OfficeSettings
    ).first()

    if existing:
        existing.office_name = office.office_name
        existing.office_latitude = office.office_latitude
        existing.office_longitude = office.office_longitude
        existing.office_radius = office.office_radius
        existing.office_start_time = office.office_start_time
        existing.office_end_time = office.office_end_time
        existing.grace_minutes = office.grace_minutes
        existing.working_hours = office.working_hours
        existing.weekend = office.weekend
        
        db.commit()
        db.refresh(existing)
        return existing
    else:
        new_office = OfficeSettings(
            office_name=office.office_name,
            office_latitude=office.office_latitude,
            office_longitude=office.office_longitude,
            office_radius=office.office_radius,
            office_start_time=office.office_start_time,
            office_end_time=office.office_end_time,
            grace_minutes=office.grace_minutes,
            working_hours=office.working_hours,
            weekend=office.weekend
        )
        db.add(new_office)
        db.commit()
        db.refresh(new_office)
        return new_office


@router.get(
    "/settings",
    response_model=OfficeSettingsResponse
)
def get_settings(
    db: Session = Depends(get_db)
):

    office = db.query(
        OfficeSettings
    ).first()

    if not office:

        raise HTTPException(
            status_code=404,
            detail="Office settings not found."
        )

    return office