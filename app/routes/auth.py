from fastapi import APIRouter,Depends
from app.schemas.user_schema import (UserCreate,userLogin)
from app.database import get_db
from app.models.user import User
from sqlalchemy.orm import Session
from app.utils.security import (verify_password, hash_password)

router = APIRouter()

"""
POST /register-UserCreate Schema-Database Session-Check Email-Hash Password-Create User
"""
@router.post("/register")
def register_user(
    user: UserCreate,
    db: Session = Depends(get_db)
):
    existing_user = db.query(User).filter(User.email == user.email).first()

    if existing_user:
        return {"message": "User with this email already exists"}
    
    hashed = hash_password(user.password)

    print("Original Password:", user.password)
    print("Hashed Password:", hashed)


    new_user = User(
        name=user.name,
        email=user.email,
        password=hash_password(user.password),
        role="employee"  # Default role for new users
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    # Implementation for user registration
    return {
        "message": "User registered successfully",
        "user": new_user
        }

"""
POST /login-Schema Validation-Search Email-Found?-NO-Invalid Email-YES-Verify Password-Wrong?-Invalid Password-Correct?-Login Successful
"""

@router.post("/login")
def login_user(
    user: userLogin,
    db: Session = Depends(get_db)
):
    
    db_user = db.query(User).filter(User.email == user.email).first()
    print("Email:", db_user.email)
    print("Stored Password:", db_user.password)
    print("Type:", type(db_user.password))
    print("Length:", len(db_user.password))

    if not db_user:
        return {"message": "Invalid email or password"}
    
    if not verify_password(user.password, db_user.password):
        return {"message": "Invalid email or password"}

    return {
                "message": "User logged in successfully"
           }

