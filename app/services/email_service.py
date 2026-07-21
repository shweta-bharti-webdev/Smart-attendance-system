import os
import smtplib

from dotenv import load_dotenv
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.application import MIMEApplication

load_dotenv()

# Read from .env
SENDER_EMAIL = os.getenv("SENDER_EMAIL")
SENDER_PASSWORD = os.getenv("SENDER_PASSWORD")

# SMTP Configuration
SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 587


def send_employee_email(
    employee_name,
    employee_id,
    employee_email,
    temporary_password,
):
    if not SENDER_EMAIL or not SENDER_PASSWORD:
        return False

    subject = "Welcome to AI Face Attendance System"

    body = f"""
Hello {employee_name},

Your account has been created successfully.

Employee ID : {employee_id}

Email : {employee_email}

Temporary Password : {temporary_password}

Please login and change your password.

Thank You
Admin
"""

    message = MIMEMultipart()

    message["From"] = SENDER_EMAIL
    message["To"] = employee_email
    message["Subject"] = subject

    message.attach(MIMEText(body, "plain"))

    try:
        server = smtplib.SMTP(
            SMTP_SERVER,
            SMTP_PORT
        )

        server.starttls()

        server.login(
            SENDER_EMAIL,
            SENDER_PASSWORD
        )

        server.send_message(message)
        server.quit()
        return True
    except Exception as exc:
        print(f"Email sending failed: {exc}")
        return False
    
    
def send_salary_slip_email(
    employee_email,
    employee_name,
    pdf_path
):
    if not SENDER_EMAIL or not SENDER_PASSWORD:
        return False

    msg = MIMEMultipart()

    msg["Subject"] = "Monthly Salary Slip"
    msg["From"] = SENDER_EMAIL
    msg["To"] = employee_email


    body = f"""
    Hello {employee_name},

    Your monthly salary slip is attached.

    Regards,
    HR Department
    """

    msg.attach(
        MIMEText(body)
    )


    with open(
        pdf_path,
        "rb"
    ) as file:

        attachment = MIMEApplication(
            file.read(),
            _subtype="pdf"
        )

        attachment.add_header(
            "Content-Disposition",
            "attachment",
            filename="salary_slip.pdf"
        )

        msg.attach(attachment)

    try:
        server = smtplib.SMTP(
            SMTP_SERVER,
            SMTP_PORT
        )
        server.starttls()
        server.login(
            SENDER_EMAIL,
            SENDER_PASSWORD
        )
        server.send_message(msg)
        server.quit()
        return True
    except Exception as exc:
        print(f"Salary slip email sending failed: {exc}")
        return False