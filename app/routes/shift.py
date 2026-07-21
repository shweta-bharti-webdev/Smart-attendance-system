from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.shift import Shift
from app.schemas.shift_schema import (
    ShiftCreate,
    ShiftResponse
)

router = APIRouter(
    prefix="/shift",
    tags=["Shift"]
)


@router.post("/create")
def create_shift(
    shift: ShiftCreate,
    db: Session = Depends(get_db)
):

    existing = db.query(Shift).filter(
        Shift.shift_name == shift.shift_name
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Shift already exists"
        )

    new_shift = Shift(**shift.model_dump())

    db.add(new_shift)
    db.commit()
    db.refresh(new_shift)

    return new_shift


@router.get("/all", response_model=list[ShiftResponse])
def get_all_shifts(
    db: Session = Depends(get_db)
):

    return db.query(Shift).all()