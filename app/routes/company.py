from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.company import Company
from app.schemas.company_schema import CompanyCreate, CompanyResponse

router = APIRouter(
    prefix="/company",
    tags=["Company"]
)


@router.post("/save", response_model=CompanyResponse)
def save_company(
    company: CompanyCreate,
    db: Session = Depends(get_db)
):

    existing = db.query(Company).first()

    if existing:

        for key, value in company.model_dump().items():
            setattr(existing, key, value)

        db.commit()
        db.refresh(existing)

        return existing

    new_company = Company(**company.model_dump())

    db.add(new_company)
    db.commit()
    db.refresh(new_company)

    return new_company


@router.get("/", response_model=CompanyResponse)
def get_company(db: Session = Depends(get_db)):

    company = db.query(Company).first()

    if company is None:
        raise HTTPException(
            status_code=404,
            detail="Company settings not found"
        )

    return company