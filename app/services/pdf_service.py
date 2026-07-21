from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.lib.enums import TA_CENTER
import os
from datetime import date


def generate_salary_slip(payroll, employee):
    """Generate a PDF salary slip for an employee."""
    folder = "pdfs"
    os.makedirs(folder, exist_ok=True)

    file_path = os.path.join(
        folder,
        f"{employee.employee_id}_{payroll.month}_{payroll.year}.pdf"
    )

    document = SimpleDocTemplate(file_path, pagesize=A4)
    styles = getSampleStyleSheet()
    content = []

    # Title
    content.append(
        Paragraph(
            "<b>Employee Salary Slip</b>",
            styles["Title"]
        )
    )
    content.append(Spacer(1, 20))

    # Employee Details
    employee_details = [
        ["Employee Name", str(employee.full_name)],
        ["Employee ID", str(employee.employee_id)],
        ["Department", str(employee.department.department_name) if employee.department else "N/A"],
        ["Designation", str(employee.designation)],
    ]

    employee_table = Table(employee_details, colWidths=[3 * inch, 3 * inch])
    employee_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), colors.lightgrey),
        ("GRID", (0, 0), (-1, -1), 1, colors.black),
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
    ]))

    content.append(employee_table)
    content.append(Spacer(1, 20))

    # Payroll Details
    payroll_data = [
        ["Month", str(payroll.month)],
        ["Year", str(payroll.year)],
        ["Basic Salary", f"₹{payroll.basic_salary:.2f}"],
        ["Present Days", str(payroll.present_days)],
        ["Absent Days", str(payroll.absent_days)],
        ["Leave Days", str(getattr(payroll, 'leave_days', 0))],
        ["Late Count", str(getattr(payroll, 'late_count', 0))],
        ["Overtime Hours", f"{getattr(payroll, 'overtime_hours', 0):.2f}"],
        ["Total Deductions", f"₹{getattr(payroll, 'deductions', 0):.2f}"],
        ["Bonus", f"₹{payroll.bonus:.2f}"],
        ["Net Salary", f"₹{payroll.net_salary:.2f}"],
    ]

    payroll_table = Table(payroll_data, colWidths=[3 * inch, 3 * inch])
    payroll_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), colors.lightgrey),
        ("GRID", (0, 0), (-1, -1), 1, colors.black),
        ("FONTNAME", (0, 0), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("BACKGROUND", (0, -1), (-1, -1), colors.lightyellow),
        ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
    ]))

    content.append(Paragraph("<b>Payroll Details</b>", styles["Heading2"]))
    content.append(Spacer(1, 10))
    content.append(payroll_table)
    content.append(Spacer(1, 20))

    # Footer
    content.append(Paragraph(
        f"<i>Generated on {date.today().strftime('%d-%m-%Y')}</i>",
        styles["Normal"]
    ))

    document.build(content)
    return file_path

def generate_attendance_report(records, filename):

    doc = SimpleDocTemplate(filename)

    styles = getSampleStyleSheet()

    heading = styles["Heading1"]

    heading.alignment = TA_CENTER

    elements = []

    elements.append(
        Paragraph(
            "AI FACE ATTENDANCE SYSTEM",
            heading
        )
    )

    elements.append(
        Paragraph(
            f"Attendance Report - {date.today()}",
            styles["Heading2"]
        )
    )

    elements.append(
        Paragraph("<br/><br/>", styles["BodyText"])
    )

    data = [

        [

            "Employee ID",

            "Employee Name",

            "Date",

            "Check In",

            "Check Out",

            "Hours",

            "Status"

        ]

    ]

    for attendance in records:

        data.append([

            attendance.employee_id,

            attendance.employee_name,

            str(attendance.attendance_date),

            str(attendance.check_in),

            str(attendance.check_out),

            str(attendance.working_hours),

            attendance.attendance_status

        ])

    table = Table(data)

    table.setStyle(

        TableStyle([

            ("BACKGROUND", (0,0), (-1,0), colors.darkblue),

            ("TEXTCOLOR", (0,0), (-1,0), colors.white),

            ("GRID",(0,0),(-1,-1),1,colors.black),

            ("FONTNAME",(0,0),(-1,0),"Helvetica-Bold"),

            ("BACKGROUND",(0,1),(-1,-1),colors.beige),

            ("ALIGN",(0,0),(-1,-1),"CENTER"),

            ("BOTTOMPADDING",(0,0),(-1,0),12)

        ])

    )

    elements.append(table)

    doc.build(elements)