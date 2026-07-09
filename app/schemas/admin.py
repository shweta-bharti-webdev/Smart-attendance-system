from pydantic import BaseModel, EmailStr


# -------------------------------
# Admin Registration
# -------------------------------
class AdminRegister(BaseModel):
    full_name: str
    email: EmailStr
    password: str


# -------------------------------
# Admin Login
# -------------------------------
class AdminLogin(BaseModel):
    email: EmailStr
    password: str


# -------------------------------
# Admin Response
# -------------------------------
class AdminResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    is_active: bool

    class Config:
        from_attributes = True