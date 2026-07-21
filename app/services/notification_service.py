from sqlalchemy.orm import Session

from app.models.notification import Notification


# ------------------------------------
# Create Notification
# ------------------------------------

def create_notification(
    db: Session,
    employee_id,
    title,
    message,
    notification_type
):

    notification = Notification(

        employee_id=employee_id,

        title=title,

        message=message,

        notification_type=notification_type

    )

    db.add(notification)

    db.commit()


# ------------------------------------
# Employee Notifications
# ------------------------------------

def get_notifications(
    db: Session,
    employee_id
):

    return db.query(
        Notification
    ).filter(
        Notification.employee_id == employee_id
    ).order_by(
        Notification.created_at.desc()
    ).all()


# ------------------------------------
# Mark Read
# ------------------------------------

def mark_read(
    db: Session,
    notification_id
):

    notification = db.query(
        Notification
    ).filter(
        Notification.id == notification_id
    ).first()

    if notification:

        notification.is_read = True

        db.commit()

    return notification