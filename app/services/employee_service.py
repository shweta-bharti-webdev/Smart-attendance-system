from sqlalchemy.orm import Session

from app.models.employee import Employee
from app.utils.employee_id_generator import generate_employee_id
from app.utils.password_generator import generate_password
from app.services.auth import (
    verify_password,
    create_access_token,
    hash_password
)
from app.services.email_service import send_employee_email


def create_employee(db: Session, employee_data):

    # Check email
    existing_employee = (
        db.query(Employee)
        .filter(Employee.email == employee_data.email)
        .first()
    )

    if existing_employee:
        return None, "Employee email already exists"

    total_employees = db.query(Employee).count()

    employee_id = generate_employee_id(
        total_employees + 1
    )

    temp_password = generate_password()

    new_employee = Employee(
        employee_id=employee_id,
        full_name=employee_data.full_name,
        email=employee_data.email,
        phone=employee_data.phone,
        department=employee_data.department,
        designation=employee_data.designation,
        salary=employee_data.salary,
        password=hash_password(temp_password)
    )

    db.add(new_employee)
    db.commit()
    db.refresh(new_employee)
    try:
        send_employee_email(
            employee_name=new_employee.full_name,
            employee_id=new_employee.employee_id,
            employee_email=new_employee.email,
            temporary_password=temp_password
        )
    except Exception:
        pass

    return {
        "employee": new_employee,
        "temporary_password": temp_password
    }, None

def employee_login(db, login_data):

    employee = (
        db.query(Employee)
        .filter(Employee.email == login_data.email)
        .first()
    )

    if not employee:
        return None, "Employee not found"

    if not verify_password(
        login_data.password,
        employee.password
    ):
        return None, "Invalid Password"

    token = create_access_token(
        {
            "employee_id": employee.employee_id
        }
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "first_login": employee.is_first_login,
        "employee_id": employee.employee_id,
        "name": employee.full_name
    }, None

def change_password(db, password_data):

    employee = (
        db.query(Employee)
        .filter(Employee.email == password_data.email)
        .first()
    )

    if not employee:
        return None, "Employee not found"

    if not verify_password(
        password_data.old_password,
        employee.password
    ):
        return None, "Old password incorrect"

    employee.password = hash_password(
        password_data.new_password
    )

    employee.is_first_login = False

    db.commit()

    return {
        "message":"Password Changed Successfully"
    }, None