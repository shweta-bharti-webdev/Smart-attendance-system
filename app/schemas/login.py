from pydantic import BaseModel, EmailStr


class EmployeeLogin(BaseModel):
    email: EmailStr
    password: str

class ChangePassword(BaseModel):
    email: EmailStr
    old_password: str
    new_password: str