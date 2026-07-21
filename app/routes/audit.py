from fastapi import APIRouter, Depends

from sqlalchemy.orm import Session

from app.database import get_db

from app.schemas.audit_schema import AuditResponse

from app.services.audit_service import get_all_logs

router = APIRouter(

    prefix="/audit",

    tags=["Audit"]

)


@router.get("/all", response_model=list[AuditResponse])
def logs(

    db: Session = Depends(get_db)

):

    return get_all_logs(db)