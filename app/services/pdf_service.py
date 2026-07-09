import os

from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate,
    Table,
    TableStyle,
    Paragraph,
    Spacer
)
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet


def generate_salary_slip(payroll, employee):

    folder = "pdfs"

    if not os.path.exists(folder):
        os.makedirs(folder)

    filename = f"{employee.employee_id}_{payroll.month}_{payroll.year}.pdf"

    filepath = os.path.join(folder, filename)

    doc = SimpleDocTemplate(filepath)

    styles = getSampleStyleSheet()

    elements = []

    title = Paragraph(
        "<b>AI Face Attendance System</b>",
        styles["Title"]
    )

    subtitle = Paragraph(
        "<b>Salary Slip</b>",
        styles["Heading2"]
    )

    elements.append(title)
    elements.append(subtitle)
    elements.append(Spacer(1, 0.3 * inch))

    data = [

        ["Employee ID", employee.employee_id],

        ["Name", employee.full_name],

        ["Department", employee.department],

        ["Designation", employee.designation],

        ["Month", payroll.month],

        ["Year", payroll.year],

        ["Basic Salary", payroll.basic_salary],

        ["Present Days", payroll.present_days],

        ["Late Days", payroll.late_days],

        ["Half Days", payroll.half_days],

        ["Absent Days", payroll.absent_days],

        ["Bonus", payroll.bonus],

        ["Deduction", payroll.deduction],

        ["Net Salary", payroll.net_salary]

    ]

    table = Table(data)

    table.setStyle(

        TableStyle([

            ("GRID", (0,0), (-1,-1), 1, colors.black),

            ("BACKGROUND", (0,0), (0,-1), colors.lightgrey),

            ("BOTTOMPADDING",(0,0),(-1,-1),8),

            ("FONTNAME",(0,0),(-1,-1),"Helvetica"),

            ("FONTSIZE",(0,0),(-1,-1),11),

        ])

    )

    elements.append(table)

    elements.append(Spacer(1,0.5*inch))

    sign = Paragraph(
        "Authorized Signature",
        styles["Normal"]
    )

    elements.append(sign)

    doc.build(elements)

    return filepath