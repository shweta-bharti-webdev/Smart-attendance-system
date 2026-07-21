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
from app.models.leave_balance import LeaveBalance
from app.services.audit_service import create_audit_log


from app.models.department import Department


def create_employee(db: Session, employee_data):

    # Check Email
    existing_employee = (
        db.query(Employee)
        .filter(Employee.email == employee_data.email)
        .first()
    )

    if existing_employee:
        return None, "Employee email already exists"

    # Check Phone (since it's a unique field in the DB)
    if employee_data.phone:
        existing_phone = (
            db.query(Employee)
            .filter(Employee.phone == employee_data.phone)
            .first()
        )
        if existing_phone:
            return None, "Employee phone number is already registered"

    # Check Department
    department = (
        db.query(Department)
        .filter(Department.id == employee_data.department_id)
        .first()
    )

    if not department:
        return None, "Department not found"

    # Generate Employee ID by finding the maximum existing numeric suffix to avoid collisions
    max_emp = db.query(Employee).order_by(Employee.id.desc()).first()
    if max_emp:
        try:
            last_num = int(max_emp.employee_id.replace("EMP", ""))
        except ValueError:
            last_num = db.query(Employee).count()
    else:
        last_num = 0

    employee_id = generate_employee_id(last_num + 1)

    # Generate Temporary Password
    temp_password = generate_password()

    new_employee = Employee(
        employee_id=employee_id,
        full_name=employee_data.full_name,
        email=employee_data.email,
        phone=employee_data.phone,
        gender=employee_data.gender,
        dob=employee_data.dob,
        blood_group=employee_data.blood_group,
        address=employee_data.address,
        emergency_contact=employee_data.emergency_contact,
        department_id=employee_data.department_id,
        designation=employee_data.designation,
        joining_date=employee_data.joining_date,
        salary=employee_data.salary,
        password=hash_password(temp_password)
    )

    try:
        db.add(new_employee)
        db.commit()
        db.refresh(new_employee)

        balance = LeaveBalance(
            employee_id=new_employee.employee_id
        )
        db.add(balance)
        db.commit()
    except Exception as e:
        db.rollback()
        err_msg = str(e)
        if "UNIQUE constraint failed" in err_msg or "Duplicate entry" in err_msg:
            if "email" in err_msg:
                return None, "Employee email already exists"
            elif "phone" in err_msg:
                return None, "Employee phone number is already registered"
            elif "employee_id" in err_msg:
                return None, "Employee ID collision occurred. Please try again."
        return None, f"Database error: {err_msg}"

    create_audit_log(
        db,
        "ADMIN",
        "Admin",
        "Create",
        "Employee",
        f"Created Employee {new_employee.employee_id}"
    )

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
    employee = None

    # Try employee_id lookup first (e.g. EMP001)
    if hasattr(login_data, 'employee_id') and login_data.employee_id:
        employee = (
            db.query(Employee)
            .filter(Employee.employee_id == login_data.employee_id)
            .first()
        )

    # Fall back to email lookup
    if not employee and hasattr(login_data, 'email') and login_data.email:
        employee = (
            db.query(Employee)
            .filter(Employee.email == login_data.email)
            .first()
        )

    if not employee:
        return None, "Employee not found. Please check your Email or Employee ID."

    if not verify_password(
        login_data.password,
        employee.password
    ):
        return None, "Invalid Password"

    token = create_access_token(
        {
            "employee_id": employee.employee_id,
            "email": employee.email,
            "role": "employee"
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
        .filter(Employee.employee_id == password_data.employee_id)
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