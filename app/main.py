
from fastapi import FastAPI, HTTPException, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates


from app.database import Base, engine

# Add these imports at the top of app/main.py
from fastapi.middleware.cors import CORSMiddleware

# Add this block right after initializing: app = FastAPI(...)


# Import Models
from app.models.admin import Admin
from app.models.employee import Employee
from app.models.attendance import Attendance
from app.models.payroll import Payroll
from app.models.department import Department
from app.models.office_settings import OfficeSettings
from app.models.holiday import Holiday
from app.models.leave import Leave
from app.models.leave_balance import LeaveBalance
from app.models.company import Company
from app.models.shift import Shift
from app.models.attendance_request import AttendanceRequest
from app.models.notification import Notification
from app.models.audit_log import AuditLog

# Import Routers
from app.routes.admin import router as admin_router
from app.routes.employee import router as employee_router
from app.routes.attendance import router as attendance_router
from app.routes.payroll import router as payroll_router
from app.routes.department import router as department_router
from app.routes.office_settings import router as office_router
from app.routes.holiday import router as holiday_router
from app.routes.leave import router as leave_router
from app.routes.dashboard import router as dashboard_router
from app.routes.employee_dashboard import router as employee_dashboard_router
from app.routes.calendar import router as calendar_router
from app.routes.reports import router as reports_router
from app.routes.company import router as company_router
from app.routes.shift import router as shift_router
from app.routes.admin_dashboard import router as admin_dashboard_router
from app.routes.attendance_request import router as attendance_request_router
from app.routes.dashboard import router as dashboard_router
from app.routes.notification import router as notification_router
from app.routes.audit import router as audit_router
from app.routes.analytics import router as analytics_router


# Create Database Tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Face Attendance System"
)
# Middlewares
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static Files

app.mount(
    "/static",
    StaticFiles(directory="app/static"),
    name="static"
)
app.mount(
    "/storage",
    StaticFiles(directory="storage"),
    name="storage"
)
app.mount(
    "/pdfs",
    StaticFiles(directory="pdfs"),
    name="pdfs"
)

# Templates

templates = Jinja2Templates(
    directory="app/templates"
)

# Include Routers
app.include_router(admin_router)
app.include_router(employee_router)
app.include_router(attendance_router)
app.include_router(payroll_router)
app.include_router(department_router)
app.include_router(office_router)
app.include_router(holiday_router)
app.include_router(leave_router)
app.include_router(calendar_router)
app.include_router(dashboard_router)
app.include_router(employee_dashboard_router)
app.include_router(calendar_router)
app.include_router(reports_router)
app.include_router(company_router)
app.include_router(shift_router)
app.include_router(admin_dashboard_router)
app.include_router(attendance_request_router)
app.include_router(notification_router)
app.include_router(audit_router)
app.include_router(analytics_router)

@app.get("/")
async def home(request: Request):
    return templates.TemplateResponse(request, "index.html")


@app.get("/{page_name}.html")
async def serve_page(page_name: str, request: Request):
    allowed_pages = {
        "index",
        "login",
        "register",
        "admin_dashboard",
        "employee_dashboard"
    }

    if page_name not in allowed_pages:
        raise HTTPException(status_code=404, detail="Page not found")

    return templates.TemplateResponse(request, f"{page_name}.html")