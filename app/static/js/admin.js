// ==========================================================================
// ADMIN DASHBOARD CONTROLLER (SPA REST API CLIENT)
// ==========================================================================

const BASE_URL = "http://127.0.0.1:8000";

// ==========================================================================
// SESSION CHECK & INITIALIZATION
// ==========================================================================
const token = localStorage.getItem("token");
const role = localStorage.getItem("role");

if (!token || role !== "admin") {
    // Session unauthorized, redirect to login
    localStorage.clear();
    window.location.href = "login.html";
}

// Decode Admin Email from JWT
function getAdminDetails() {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return {
            email: payload.sub || "admin@company.com",
            name: "System Administrator"
        };
    } catch (e) {
        return {
            email: "admin@company.com",
            name: "System Administrator"
        };
    }
}

// Global cached lists
let employeesCache = [];

document.addEventListener("DOMContentLoaded", () => {
    // Set admin names in header/profile
    const adminDetails = getAdminDetails();
    document.getElementById("adminHeaderName").innerText = adminDetails.name;
    document.getElementById("profileAdminName").innerText = adminDetails.name;
    document.getElementById("profileAdminEmail").innerText = adminDetails.email;

    // Load home dashboard
    initTabRouting();
    fetchDashboardStats();

    // Attach listeners
    setupCRUDListeners();
    setupAttendanceListeners();
    setupPayrollListeners();
    setupLogoutListeners();
});

// ==========================================================================
// SPA TAB NAVIGATION
// ==========================================================================
function initTabRouting() {
    const navItems = document.querySelectorAll(".nav-item[data-target]");
    const panels = document.querySelectorAll(".content-panel");
    const headerTitle = document.getElementById("headerTitle");

    navItems.forEach(item => {
        item.addEventListener("click", (e) => {
            e.preventDefault();
            const targetId = item.getAttribute("data-target");

            // Deactivate all
            navItems.forEach(n => n.classList.remove("active"));
            panels.forEach(p => p.classList.remove("active"));

            // Activate clicked
            item.classList.add("active");
            document.getElementById(targetId).classList.add("active");

            // Set Title
            const titleText = item.innerText.trim();
            headerTitle.innerText = titleText;

            // Trigger specific loads
            switch (targetId) {
                case "section-dashboard":
                    fetchDashboardStats();
                    break;
                case "section-employees":
                    fetchEmployees();
                    break;
                case "section-attendance":
                    fetchAttendanceLogs();
                    break;
                case "section-payroll":
                    loadPayrollEmployeesDropdown();
                    break;
                case "section-reports":
                    fetchReportsStats();
                    break;
            }
        });
    });
}

// ==========================================================================
// API GET HEADERS HELPER
// ==========================================================================
function getHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
    };
}

// ==========================================================================
// DASHBOARD VIEW METHODS
// ==========================================================================
async function fetchDashboardStats() {
    try {
        const response = await fetch(`${BASE_URL}/admin/dashboard`, {
            method: "GET",
            headers: getHeaders()
        });

        if (!response.ok) throw new Error("Failed to fetch dashboard statistics");
        const stats = await response.json();

        // Update dashboard widgets
        document.getElementById("dashboardTotalEmployees").innerText = stats.total_employees;
        document.getElementById("dashboardPresentToday").innerText = stats.present_today;
        document.getElementById("dashboardLateToday").innerText = stats.late_today;
        document.getElementById("dashboardAbsentToday").innerText = stats.absent_today;

        // Detail list
        document.getElementById("detailPresentCount").innerText = stats.present_today;
        document.getElementById("detailLateCount").innerText = stats.late_today;
        document.getElementById("detailHalfDayCount").innerText = stats.half_day;
        document.getElementById("detailEarlyLeaveCount").innerText = stats.early_leave;

    } catch (error) {
        console.error("Dashboard error:", error);
    }
}

// Quick actions navigation mapping
document.getElementById("actionBtnAddEmployee").addEventListener("click", () => {
    document.getElementById("menuCreateEmployee").click();
});
document.getElementById("actionBtnCheckAttendance").addEventListener("click", () => {
    document.getElementById("menuAttendance").click();
});
document.getElementById("actionBtnManagePayroll").addEventListener("click", () => {
    document.getElementById("menuPayroll").click();
});

// ==========================================================================
// EMPLOYEE CRUD OPERATIONS
// ==========================================================================
function setupCRUDListeners() {
    // Create Employee Submit
    const createForm = document.getElementById("createEmployeeForm");
    const createMsg = document.getElementById("createEmployeeMessage");
    const successModal = document.getElementById("createSuccessModal");
    const btnConfirmCloseSuccess = document.getElementById("btnConfirmCloseSuccess");

    createForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        createMsg.className = "form-message";
        createMsg.innerText = "";

        const payload = {
            full_name: document.getElementById("empFullName").value,
            email: document.getElementById("empEmail").value,
            phone: document.getElementById("empPhone").value,
            department: document.getElementById("empDepartment").value,
            designation: document.getElementById("empDesignation").value,
            salary: parseFloat(document.getElementById("empSalary").value)
        };

        try {
            const response = await fetch(`${BASE_URL}/employee/create`, {
                method: "POST",
                headers: getHeaders(),
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok) {
                createMsg.className = "form-message error";
                createMsg.innerText = data.detail || "Error creating employee.";
                return;
            }

            // Success: clear form
            createForm.reset();
            
            // Populate Modal Creds and Open
            document.getElementById("successEmpId").innerText = data.employee_id;
            document.getElementById("successTempPassword").innerText = data.temporary_password;
            successModal.classList.add("open");

        } catch (error) {
            console.error(error);
            createMsg.className = "form-message error";
            createMsg.innerText = "Connection loss. Server unreachable.";
        }
    });

    btnConfirmCloseSuccess.addEventListener("click", () => {
        successModal.classList.remove("open");
        document.getElementById("menuEmployees").click(); // Redirect to list
    });

    // Close Modals
    document.getElementById("btnCloseEditModal").addEventListener("click", () => {
        document.getElementById("editEmployeeModal").classList.remove("open");
    });

    // Edit Form Submit
    const editForm = document.getElementById("editEmployeeForm");
    const editMsg = document.getElementById("editEmployeeMessage");

    editForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        editMsg.className = "form-message";
        editMsg.innerText = "";

        const empId = document.getElementById("editEmpIdHidden").value;
        const payload = {
            full_name: document.getElementById("editEmpFullName").value,
            phone: document.getElementById("editEmpPhone").value,
            department: document.getElementById("editEmpDepartment").value,
            designation: document.getElementById("editEmpDesignation").value,
            salary: parseFloat(document.getElementById("editEmpSalary").value),
            is_active: document.getElementById("editEmpActive").checked
        };

        try {
            const response = await fetch(`${BASE_URL}/employee/update/${empId}`, {
                method: "PUT",
                headers: getHeaders(),
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok) {
                editMsg.className = "form-message error";
                editMsg.innerText = data.detail || "Error updating employee.";
                return;
            }

            editMsg.className = "form-message success";
            editMsg.innerText = "Employee profile updated successfully!";

            setTimeout(() => {
                document.getElementById("editEmployeeModal").classList.remove("open");
                fetchEmployees(); // reload list
            }, 1000);

        } catch (error) {
            editMsg.className = "form-message error";
            editMsg.innerText = "Connection lost.";
        }
    });

    // Search bar filter keyup event
    document.getElementById("employeeSearchInput").addEventListener("keyup", (e) => {
        const query = e.target.value.toLowerCase();
        filterEmployeesTable(query);
    });
}

async function fetchEmployees() {
    const tableBody = document.getElementById("employeesTableBody");
    tableBody.innerHTML = `<tr><td colspan="10" class="text-center">Loading employee records...</td></tr>`;

    try {
        const response = await fetch(`${BASE_URL}/employee/all`, {
            method: "GET",
            headers: getHeaders()
        });

        if (!response.ok) throw new Error("Failed to load employees");
        employeesCache = await response.json();
        renderEmployeesTable(employeesCache);

    } catch (error) {
        tableBody.innerHTML = `<tr><td colspan="10" class="text-center" style="color: #EF4444;">Failed to retrieve records from server.</td></tr>`;
    }
}

function renderEmployeesTable(list) {
    const tableBody = document.getElementById("employeesTableBody");
    tableBody.innerHTML = "";

    if (list.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="10" class="text-center">No employee accounts found.</td></tr>`;
        return;
    }

    list.forEach(emp => {
        const row = document.createElement("tr");

        const faceBadge = emp.face_registered 
            ? `<span class="badge success">Registered</span>` 
            : `<span class="badge danger">Not Scanned</span>`;

        const statusBadge = emp.is_active 
            ? `<span class="badge info">Active</span>` 
            : `<span class="badge warning">Suspended</span>`;

        row.innerHTML = `
            <td><strong>${emp.employee_id}</strong></td>
            <td>${emp.full_name}</td>
            <td>${emp.email}</td>
            <td>${emp.phone}</td>
            <td>${emp.department}</td>
            <td>${emp.designation}</td>
            <td>₹${emp.salary.toLocaleString()}</td>
            <td>${faceBadge}</td>
            <td>${statusBadge}</td>
            <td>
                <button class="btn-icon edit" onclick="openEditEmployeeModal('${emp.employee_id}')" title="Edit Profile"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-icon delete" onclick="deleteEmployee('${emp.employee_id}')" title="Delete Profile"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function filterEmployeesTable(query) {
    const filtered = employeesCache.filter(emp => 
        emp.full_name.toLowerCase().includes(query) ||
        emp.employee_id.toLowerCase().includes(query) ||
        emp.department.toLowerCase().includes(query) ||
        emp.designation.toLowerCase().includes(query)
    );
    renderEmployeesTable(filtered);
}

// Global modal triggers since elements are dynamically generated
window.openEditEmployeeModal = function(empId) {
    const emp = employeesCache.find(e => e.employee_id === empId);
    if (!emp) return;

    document.getElementById("editEmpIdHidden").value = emp.employee_id;
    document.getElementById("editEmpFullName").value = emp.full_name;
    document.getElementById("editEmpPhone").value = emp.phone;
    document.getElementById("editEmpDepartment").value = emp.department;
    document.getElementById("editEmpDesignation").value = emp.designation;
    document.getElementById("editEmpSalary").value = emp.salary;
    document.getElementById("editEmpActive").checked = emp.is_active;

    document.getElementById("editEmployeeMessage").innerText = "";
    document.getElementById("editEmployeeModal").classList.add("open");
};

window.deleteEmployee = async function(empId) {
    if (!confirm(`Are you sure you want to permanently delete Employee ID ${empId}?`)) return;

    try {
        const response = await fetch(`${BASE_URL}/employee/delete/${empId}`, {
            method: "DELETE",
            headers: getHeaders()
        });

        if (!response.ok) {
            const data = await response.json();
            alert(data.detail || "Error deleting employee.");
            return;
        }

        alert("Employee profile successfully removed.");
        fetchEmployees(); // reload

    } catch (error) {
        console.error(error);
        alert("Server communication failure.");
    }
};

// ==========================================================================
// ATTENDANCE LOG VIEWER
// ==========================================================================
function setupAttendanceListeners() {
    document.getElementById("btnRefreshAttendance").addEventListener("click", fetchAttendanceLogs);
}

async function fetchAttendanceLogs() {
    const tableBody = document.getElementById("attendanceTableBody");
    tableBody.innerHTML = `<tr><td colspan="7" class="text-center">Loading logs...</td></tr>`;

    try {
        const response = await fetch(`${BASE_URL}/admin/attendance-list`, {
            method: "GET",
            headers: getHeaders()
        });

        if (!response.ok) throw new Error("Failed to load logs");
        const logs = await response.json();

        tableBody.innerHTML = "";

        if (logs.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="7" class="text-center">No logs marked yet.</td></tr>`;
            return;
        }

        logs.forEach(log => {
            const row = document.createElement("tr");

            let statusClass = "info";
            if (log.status === "Present") statusClass = "success";
            else if (log.status === "Late") statusClass = "warning";
            else if (log.status === "Half Day" || log.status === "Early Leave") statusClass = "danger";

            row.innerHTML = `
                <td><strong>${log.employee_id}</strong></td>
                <td>${log.employee_name}</td>
                <td>${new Date(log.date).toLocaleDateString()}</td>
                <td>${log.check_in || '--:--'}</td>
                <td>${log.check_out || '--:--'}</td>
                <td>${log.working_hours ? log.working_hours.toFixed(2) + " hrs" : "0 hrs"}</td>
                <td><span class="badge ${statusClass}">${log.status}</span></td>
            `;
            tableBody.appendChild(row);
        });

    } catch (error) {
        tableBody.innerHTML = `<tr><td colspan="7" class="text-center" style="color: #EF4444;">Failed to retrieve records.</td></tr>`;
    }
}

// ==========================================================================
// PAYROLL WORKFLOW
// ==========================================================================
function setupPayrollListeners() {
    const form = document.getElementById("payrollGenerateForm");
    const payMsg = document.getElementById("payrollMessage");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        payMsg.className = "form-message";
        payMsg.innerText = "";

        const empId = document.getElementById("payrollEmployeeSelect").value;
        const month = parseInt(document.getElementById("payrollMonth").value);
        const year = parseInt(document.getElementById("payrollYear").value);

        if (!empId) {
            payMsg.className = "form-message error";
            payMsg.innerText = "Select a valid employee.";
            return;
        }

        try {
            // Generate Payroll (Query Parameters)
            const response = await fetch(`${BASE_URL}/payroll/generate?employee_id=${empId}&month=${month}&year=${year}`, {
                method: "POST",
                headers: getHeaders()
            });

            const data = await response.json();

            if (!response.ok) {
                payMsg.className = "form-message error";
                payMsg.innerText = data.detail || "Failed to generate payroll.";
                return;
            }

            payMsg.className = "form-message success";
            payMsg.innerText = "Payroll generated successfully!";

            // Update Slip display
            document.getElementById("payrollSlipEmpty").classList.add("hidden");
            document.getElementById("payrollSlipContent").classList.remove("hidden");

            const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
            document.getElementById("slipMonthYear").innerText = `${monthNames[month - 1]} ${year}`;
            document.getElementById("slipEmpId").innerText = data.employee_id;
            document.getElementById("slipBasic").innerText = `₹${data.basic_salary.toLocaleString()}`;
            document.getElementById("slipPresent").innerText = data.present_days;
            document.getElementById("slipLate").innerText = data.late_days;
            document.getElementById("slipHalfDay").innerText = data.half_days;
            document.getElementById("slipAbsent").innerText = data.absent_days;
            document.getElementById("slipDeduction").innerText = `-₹${data.deduction.toLocaleString()}`;
            document.getElementById("slipBonus").innerText = `+₹${data.bonus.toLocaleString()}`;
            document.getElementById("slipNet").innerText = `₹${data.net_salary.toLocaleString()}`;

            // PDF Slip Download Route Link
            const pdfUrl = `${BASE_URL}/payroll/salary-slip/${empId}/${month}/${year}`;
            document.getElementById("slipDownloadBtn").setAttribute("href", pdfUrl);

        } catch (error) {
            console.error(error);
            payMsg.className = "form-message error";
            payMsg.innerText = "Connection failed.";
        }
    });
}

async function loadPayrollEmployeesDropdown() {
    const select = document.getElementById("payrollEmployeeSelect");
    select.innerHTML = `<option value="">-- Loading list --</option>`;

    try {
        const response = await fetch(`${BASE_URL}/employee/all`, {
            method: "GET",
            headers: getHeaders()
        });

        if (!response.ok) throw new Error();
        const employees = await response.json();

        select.innerHTML = `<option value="">-- Choose Employee --</option>`;
        employees.forEach(emp => {
            const opt = document.createElement("option");
            opt.value = emp.employee_id;
            opt.innerText = `${emp.full_name} (${emp.employee_id})`;
            select.appendChild(opt);
        });

    } catch (e) {
        select.innerHTML = `<option value="">-- Failed to load --</option>`;
    }
}

// ==========================================================================
// REPORTS ANALYTICS GAUGE RENDER
// ==========================================================================
async function fetchReportsStats() {
    try {
        const response = await fetch(`${BASE_URL}/admin/dashboard`, {
            method: "GET",
            headers: getHeaders()
        });

        if (!response.ok) return;
        const stats = await response.json();

        const total = stats.total_employees || 0;
        const present = stats.present_today || 0;
        const late = stats.late_today || 0;

        // Compliance Ratio
        const complianceRate = total > 0 ? Math.round((present / total) * 100) : 0;
        document.getElementById("attendanceRateVal").innerText = `${complianceRate}%`;
        document.getElementById("attendanceRateProgress").style.background = `conic-gradient(#10B981 ${complianceRate}%, #1E293B ${complianceRate}% 100%)`;

        // Punctuality Rate
        const punctual = present - late;
        const punctualityRate = present > 0 ? Math.round((punctual / present) * 100) : 0;
        document.getElementById("punctualityRateVal").innerText = `${punctualityRate}%`;
        document.getElementById("punctualityRateProgress").style.background = `conic-gradient(#3B82F6 ${punctualityRate}%, #1E293B ${punctualityRate}% 100%)`;

        // Detailed Metrics
        document.getElementById("reportTotalRecords").innerText = total;
        document.getElementById("reportPunctualCount").innerText = punctual;

        // Fetch logs to calculate avg work hours
        const logsResponse = await fetch(`${BASE_URL}/admin/attendance-list`, {
            method: "GET",
            headers: getHeaders()
        });
        if (logsResponse.ok) {
            const logs = await logsResponse.json();
            const checkedLogs = logs.filter(l => l.working_hours);
            if (checkedLogs.length > 0) {
                const totalHours = checkedLogs.reduce((acc, curr) => acc + curr.working_hours, 0);
                const avgHours = (totalHours / checkedLogs.length).toFixed(1);
                document.getElementById("reportAvgHours").innerText = `${avgHours} hrs`;
            } else {
                document.getElementById("reportAvgHours").innerText = `0 hrs`;
            }
        }

    } catch (e) {
        console.error(e);
    }
}

// ==========================================================================
// LOGOUT CONTROL
// ==========================================================================
function setupLogoutListeners() {
    const handleLogout = (e) => {
        e.preventDefault();
        if (confirm("Confirm sign out of current session?")) {
            localStorage.clear();
            window.location.href = "login.html";
        }
    };

    document.getElementById("adminLogoutLink").addEventListener("click", handleLogout);
    document.getElementById("btnAdminLogoutAction").addEventListener("click", handleLogout);
}
