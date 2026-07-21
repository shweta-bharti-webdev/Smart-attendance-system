from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db

from app.schemas.notification_schema import NotificationResponse

from app.services.notification_service import (
    get_notifications,
    mark_read
)

router = APIRouter(

    prefix="/notification",

    tags=["Notification"]

)


@router.get("/{employee_id}", response_model=list[NotificationResponse])
def notifications(

    employee_id: str,

    db: Session = Depends(get_db)

):

    return get_notifications(

        db,

        employee_id

    )


@router.put("/read/{notification_id}")
def read_notification(

    notification_id: int,

    db: Session = Depends(get_db)

):

    mark_read(

        db,

        notification_id

    )

    return {

        "message": "Notification Read"

    }