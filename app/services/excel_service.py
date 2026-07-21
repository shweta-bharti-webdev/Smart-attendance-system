from openpyxl import Workbook
from openpyxl.styles import Font


def attendance_to_excel(records, filename):

    workbook = Workbook()

    sheet = workbook.active

    sheet.title = "Attendance Report"

    headers = [

        "Employee ID",

        "Employee Name",

        "Date",

        "Check In",

        "Check Out",

        "Working Hours",

        "Status"

    ]

    for col, header in enumerate(headers, start=1):

        cell = sheet.cell(
            row=1,
            column=col
        )

        cell.value = header

        cell.font = Font(bold=True)

    row = 2

    for attendance in records:

        sheet.cell(row=row, column=1).value = attendance.employee_id
        sheet.cell(row=row, column=2).value = attendance.employee_name
        sheet.cell(row=row, column=3).value = str(attendance.attendance_date)
        sheet.cell(row=row, column=4).value = str(attendance.check_in)
        sheet.cell(row=row, column=5).value = str(attendance.check_out)
        sheet.cell(row=row, column=6).value = attendance.working_hours
        sheet.cell(row=row, column=7).value = attendance.attendance_status

        row += 1

    workbook.save(filename)