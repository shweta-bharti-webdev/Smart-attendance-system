from fastapi import APIRouter, Depends, HTTPException

from sqlalchemy.orm import Session

from app.database import get_db

from app.models.holiday import Holiday

from app.schemas.holiday_schema import (
    HolidayCreate,
    HolidayResponse
)

router = APIRouter(
    prefix="/holiday",
    tags=["Holiday"]
)


@router.post("/create", response_model=HolidayResponse)
def create_holiday(
    holiday: HolidayCreate,
    db: Session = Depends(get_db)
):

    existing = db.query(Holiday).filter(
        Holiday.holiday_date == holiday.holiday_date
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Holiday already exists."
        )

    new_holiday = Holiday(
        holiday_name=holiday.holiday_name,
        holiday_date=holiday.holiday_date,
        description=holiday.description
    )

    db.add(new_holiday)

    db.commit()

    db.refresh(new_holiday)

    return new_holiday


@router.get("/all", response_model=list[HolidayResponse])
def get_holidays(
    db: Session = Depends(get_db)
):

    return db.query(Holiday).all()


@router.delete("/{holiday_id}")
def delete_holiday(
    holiday_id: int,
    db: Session = Depends(get_db)
):

    holiday = db.query(Holiday).filter(
        Holiday.id == holiday_id
    ).first()

    if holiday is None:
        raise HTTPException(
            status_code=404,
            detail="Holiday not found"
        )

    db.delete(holiday)

    db.commit()

    return {
        "message": "Holiday Deleted Successfully"
    }