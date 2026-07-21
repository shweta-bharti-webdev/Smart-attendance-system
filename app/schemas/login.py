from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional


class EmployeeLogin(BaseModel):
    email: Optional[str] = None         # can be an email address
    employee_id: Optional[str] = None   # can be an EMP-style ID
    password: str
    
    @field_validator('email', 'employee_id')
    @classmethod
    def at_least_one_identifier(cls, v, info):
        if info.field_name == 'email' and v is None:
            if info.data.get('employee_id') is None:
                raise ValueError('Either email or employee_id must be provided')
        if info.field_name == 'employee_id' and v is None:
            if info.data.get('email') is None:
                raise ValueError('Either email or employee_id must be provided')
        return v

class ChangePassword(BaseModel):
    employee_id: str
    old_password: str
    new_password: str