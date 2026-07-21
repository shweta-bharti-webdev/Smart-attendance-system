from sqlalchemy.orm import Session

from app.models.audit_log import AuditLog


def create_audit_log(
    db: Session,
    user_id,
    role,
    action,
    module,
    description,
    ip_address="System"
):

    log = AuditLog(

        user_id=user_id,

        user_role=role,

        action=action,

        module=module,

        description=description,

        ip_address=ip_address

    )

    db.add(log)

    db.commit()


def get_all_logs(db: Session):

    return db.query(
        AuditLog
    ).order_by(
        AuditLog.created_at.desc()
    ).all()