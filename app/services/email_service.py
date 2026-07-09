import os
import smtplib

from dotenv import load_dotenv
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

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