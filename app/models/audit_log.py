from sqlalchemy import Column, Integer, String, DateTime
from datetime import datetime

from app.database import Base


class AuditLog(Base):

    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(String)

    user_role = Column(String)

    action = Column(String)

    module = Column(String)

    description = Column(String)

    ip_address = Column(String)

    created_at = Column(DateTime, default=datetime.utcnow)