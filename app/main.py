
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

# Import Routers
from app.routes.admin import router as admin_router
from app.routes.employee import router as employee_router
from app.routes.attendance import router as attendance_router
from app.routes.payroll import router as payroll_router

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

# Templates

templates = Jinja2Templates(
    directory="app/templates"
)

# Include Routers
app.include_router(admin_router)
app.include_router(employee_router)
app.include_router(attendance_router)
app.include_router(payroll_router)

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