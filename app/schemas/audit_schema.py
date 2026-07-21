from datetime import datetime
from pydantic import BaseModel


class AuditResponse(BaseModel):

    id: int

    user_id: str

    user_role: str

    action: str

    module: str

    description: str

    ip_address: str

    created_at: datetime

    class Config:
        from_attributes = True