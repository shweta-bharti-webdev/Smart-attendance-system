// ==========================================================================
// EMPLOYEE DASHBOARD CONTROLLER (SPA REST API CLIENT)
// ==========================================================================

const BASE_URL = "http://127.0.0.1:8000";

// ==========================================================================
// SESSION CHECK & INITIALIZATION
// ==========================================================================
const token = localStorage.getItem("token");
const role = localStorage.getItem("role");
const employeeId = getEmployeeIdFromToken();

if (!token || role !== "employee" || !employeeId) {
    localStorage.clear();
    window.location.href = "login.html";
}

// Decode Employee ID from JWT payload
function getEmployeeIdFromToken() {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.employee_id || null;
    } catch (e) {
        return null;
    }
}

// Global Camera streams caches
let activeStream = null;
let activeRegStream = null;
let capturedSnapshotBlob = null;
let registrationAngleBlobs = [];

document.addEventListener("DOMContentLoaded", () => {
    // Show clock / calendar widget
    startClockWidget();

    // Check first-time login
    const firstLogin = localStorage.getItem("first_login");
    if (firstLogin === "true") {
        document.getElementById("forcePasswordResetModal").classList.add("open");
        setupForcePasswordResetListener();
    } else {
        fetchEmployeeDetails();
    }

    // SPA Nav Tab Setup
    initTabRouting();

    // Setup action listeners
    setupAttendancePanel();
    setupFaceRegistrationPanel();
    setupSettingsPanel();
    setupLogout();
});

// ==========================================================================
// CLOCK WIDGET
// ==========================================================================
function startClockWidget() {
    const timeEl = document.getElementById("widgetTime");
    const dateEl = document.getElementById("widgetDate");

    const update = () => {
        const now = new Date();
        timeEl.innerText = now.toLocaleTimeString();
        dateEl.innerText = now.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    };
    update();
    setInterval(update, 1000);
}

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

            // Deactivate cameras before switching views
            stopAllCameras();

            // Deactivate tabs
            navItems.forEach(n => n.classList.remove("active"));
            panels.forEach(p => p.classList.remove("active"));

            // Activate current
            item.classList.add("active");
            document.getElementById(targetId).classList.add("active");

            // Title
            headerTitle.innerText = item.innerText.trim();

            // Tab action dispatch
            switch (targetId) {
                case "section-dashboard":
                    fetchEmployeeDetails();
                    break;
                case "section-payroll":
                    fetchPayrollHistory();
                    break;
                case "section-profile":
                    fetchProfileDetails();
                    break;
            }
        });
    });
}

function stopAllCameras() {
    if (activeStream) {
        activeStream.getTracks().forEach(track => track.stop());
        activeStream = null;
    }
    if (activeRegStream) {
        activeRegStream.getTracks().forEach(track => track.stop());
        activeRegStream = null;
    }
    
    // Reset viewports
    document.getElementById("webcamStream").classList.add("hidden");
    document.getElementById("snapshotCanvas").classList.add("hidden");
    document.getElementById("cameraPlaceholder").classList.remove("hidden");
    document.getElementById("btnCaptureSnapshot").classList.add("hidden");
    document.getElementById("btnRetakeSnapshot").classList.add("hidden");

    document.getElementById("regWebcamStream").classList.add("hidden");
    document.getElementById("regSnapshotCanvas").classList.add("hidden");
    document.getElementById("regCameraPlaceholder").classList.remove("hidden");
    document.getElementById("btnCaptureRegAngle").classList.add("hidden");
    document.getElementById("btnResetRegCaptures").classList.add("hidden");
}

// Quick action shortcuts
document.getElementById("quickBtnCheckIn").addEventListener("click", () => document.getElementById("menuMarkAttendance").click());
document.getElementById("quickBtnRegisterFace").addEventListener("click", () => document.getElementById("menuRegisterFace").click());
document.getElementById("quickBtnViewSalary").addEventListener("click", () => document.getElementById("menuPayroll").click());

// ==========================================================================
// API CLIENT SETUP & GENERAL GETTERS
// ==========================================================================
function getHeaders() {
    return {
        "Authorization": `Bearer ${token}`
    };
}

async function fetchEmployeeDetails() {
    try {
        const response = await fetch(`${BASE_URL}/employee/${employeeId}`, {
            headers: { "Authorization": `Bearer ${token}` }
        });
        if (!response.ok) throw new Error();
        const emp = await response.json();

        // Header elements
        document.getElementById("employeeHeaderName").innerText = emp.full_name;
        document.getElementById("welcomeGreeting").innerText = `Hello, ${emp.full_name.split(' ')[0]}!`;

        // Dashboard fields
        document.getElementById("dashEmpId").innerText = emp.employee_id;
        document.getElementById("dashEmpDept").innerText = emp.department;
        document.getElementById("dashEmpDesg").innerText = emp.designation;
        document.getElementById("dashEmpBio").innerText = emp.face_registered ? "AI Enrolled" : "Not Enrolled";
        document.getElementById("dashEmpBio").className = emp.face_registered ? "text-success" : "text-danger";

        // Query today's attendance logs
        checkTodayStatus();

    } catch (e) {
        console.error("Failed to sync profile");
    }
}

async function checkTodayStatus() {
    const statusText = document.getElementById("todayAttendanceStatus");
    const container = document.getElementById("statusBadgeContainer");
    const checkInText = document.getElementById("todayCheckInTime");
    const checkOutText = document.getElementById("todayCheckOutTime");

    try {
        const response = await fetch(`${BASE_URL}/admin/employee-attendance/${employeeId}`, {
            headers: { "Authorization": `Bearer ${token}` }
        });
        if (!response.ok) return;
        const logs = await response.json();

        const todayStr = new Date().toDateString();
        const todayLog = logs.find(log => new Date(log.attendance_date).toDateString() === todayStr);

        if (todayLog) {
            statusText.innerText = todayLog.status;
            checkInText.innerText = todayLog.check_in || "--:--";
            checkOutText.innerText = todayLog.check_out || "--:--";
            
            if (todayLog.status === "Present" || todayLog.status === "Late") {
                container.innerHTML = `<i class="fa-solid fa-calendar-check" style="color: #10B981;"></i>`;
            } else {
                container.innerHTML = `<i class="fa-solid fa-calendar-minus" style="color: #F59E0B;"></i>`;
            }
        } else {
            statusText.innerText = "Not Logged Yet";
            checkInText.innerText = "--:--";
            checkOutText.innerText = "--:--";
            container.innerHTML = `<i class="fa-solid fa-calendar-minus" style="color: #94A3B8;"></i>`;
        }
    } catch (e) {
        console.error(e);
    }
}

// ==========================================================================
// FORCE PASSWORD RESET (FIRST LOGIN)
// ==========================================================================
function setupForcePasswordResetListener() {
    const form = document.getElementById("forceChangePasswordForm");
    const msg = document.getElementById("forcePasswordMessage");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        msg.className = "form-message";
        msg.innerText = "";

        const oldPass = document.getElementById("forceOldPassword").value;
        const newPass = document.getElementById("forceNewPassword").value;
        const confirmPass = document.getElementById("forceConfirmNewPassword").value;

        if (newPass !== confirmPass) {
            msg.className = "form-message error";
            msg.innerText = "Confirm password mismatch.";
            return;
        }

        try {
            // Retrieve employee email by parsing claims if possible, or querying. We fetch profile first to get email.
            const profileResponse = await fetch(`${BASE_URL}/employee/${employeeId}`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (!profileResponse.ok) throw new Error("Credentials check failed.");
            const emp = await profileResponse.json();

            const payload = {
                email: emp.email,
                old_password: oldPass,
                new_password: newPass
            };

            const response = await fetch(`${BASE_URL}/employee/change-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok) {
                msg.className = "form-message error";
                msg.innerText = data.detail || "Reset failed.";
                return;
            }

            msg.className = "form-message success";
            msg.innerText = "Password initialized successfully! Loading Dashboard...";

            setTimeout(() => {
                localStorage.setItem("first_login", "false");
                document.getElementById("forcePasswordResetModal").classList.remove("open");
                fetchEmployeeDetails();
            }, 2000);

        } catch (error) {
            msg.className = "form-message error";
            msg.innerText = "Error completing reset.";
        }
    });
}

// ==========================================================================
// ATTENDANCE SUBMISSION PANEL (GEOLOCATION & SNAP CAMERA)
// ==========================================================================
let userLatitude = null;
let userLongitude = null;

function setupAttendancePanel() {
    const btnStart = document.getElementById("btnStartCamera");
    const video = document.getElementById("webcamStream");
    const canvas = document.getElementById("snapshotCanvas");
    const placeholder = document.getElementById("cameraPlaceholder");
    
    const btnCapture = document.getElementById("btnCaptureSnapshot");
    const btnRetake = document.getElementById("btnRetakeSnapshot");
    const btnCheckIn = document.getElementById("btnCheckInAction");
    const btnCheckOut = document.getElementById("btnCheckOutAction");
    const msg = document.getElementById("attendanceMessage");

    // Camera initializer
    btnStart.addEventListener("click", async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
            activeStream = stream;
            video.srcObject = stream;
            
            // Switch views
            placeholder.classList.add("hidden");
            video.classList.remove("hidden");
            btnCapture.classList.remove("hidden");
            btnRetake.classList.add("hidden");
            canvas.classList.add("hidden");
            
            // Trigger GPS Location fetch
            fetchGPSCoordinates();

        } catch (err) {
            alert("Camera initialization permission denied or hardware unavailable.");
        }
    });

    // Capture snapshot
    btnCapture.addEventListener("click", () => {
        if (!activeStream) return;

        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Hide stream, show image representation
        video.classList.add("hidden");
        canvas.classList.remove("hidden");
        btnCapture.classList.add("hidden");
        btnRetake.classList.remove("hidden");

        // Convert canvas image data to blob
        canvas.toBlob((blob) => {
            capturedSnapshotBlob = blob;
            evaluateAttendanceButtons();
        }, "image/jpeg", 0.95);
    });

    // Retake snapshot
    btnRetake.addEventListener("click", () => {
        canvas.classList.add("hidden");
        video.classList.remove("hidden");
        btnCapture.classList.remove("hidden");
        btnRetake.classList.add("hidden");
        
        capturedSnapshotBlob = null;
        evaluateAttendanceButtons();
    });

    // Check-in Action
    btnCheckIn.addEventListener("click", async () => {
        msg.className = "form-message";
        msg.innerText = "Authenticating attendance log...";
        btnCheckIn.disabled = true;

        if (!capturedSnapshotBlob || userLatitude === null || userLongitude === null) {
            msg.className = "form-message error";
            msg.innerText = "Biometric selfie snap and valid GPS location are required.";
            btnCheckIn.disabled = false;
            return;
        }

        const formData = new FormData();
        formData.append("employee_id", employeeId);
        formData.append("latitude", userLatitude);
        formData.append("longitude", userLongitude);
        // Create file object from blob
        const file = new File([capturedSnapshotBlob], "selfie.jpg", { type: "image/jpeg" });
        formData.append("image", file);

        try {
            const response = await fetch(`${BASE_URL}/attendance/check-in`, {
                method: "POST",
                headers: getHeaders(),
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                msg.className = "form-message error";
                msg.innerText = data.detail || "Authentication Failed. Try scanning face again.";
                btnCheckIn.disabled = false;
                return;
            }

            msg.className = "form-message success";
            msg.innerText = data.message || "Attendance Check-In logged successfully!";
            
            // Clean viewports
            btnRetake.click(); 
            checkTodayStatus();

        } catch (e) {
            msg.className = "form-message error";
            msg.innerText = "Error marking attendance.";
            btnCheckIn.disabled = false;
        }
    });

    // Check-out Action
    btnCheckOut.addEventListener("click", async () => {
        msg.className = "form-message";
        msg.innerText = "Marking checkout logout...";
        btnCheckOut.disabled = true;

        const formData = new FormData();
        formData.append("employee_id", employeeId);

        try {
            const response = await fetch(`${BASE_URL}/attendance/check-out`, {
                method: "POST",
                headers: getHeaders(),
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                msg.className = "form-message error";
                msg.innerText = data.detail || "Exit checkout failed.";
                btnCheckOut.disabled = false;
                return;
            }

            msg.className = "form-message success";
            msg.innerText = data.message || "Attendance Check-Out logged successfully!";
            checkTodayStatus();
            btnCheckOut.disabled = false;

        } catch (e) {
            msg.className = "form-message error";
            msg.innerText = "Error completing exit log.";
            btnCheckOut.disabled = false;
        }
    });
}

function fetchGPSCoordinates() {
    const geoText = document.getElementById("geoCoordinateText");
    const geoBox = document.getElementById("geoStatusBox");

    if (!navigator.geolocation) {
        geoText.innerText = "Geolocation not supported by browser.";
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            userLatitude = pos.coords.latitude;
            userLongitude = pos.coords.longitude;
            geoText.innerText = `Lat: ${userLatitude.toFixed(6)}, Lng: ${userLongitude.toFixed(6)}`;
            evaluateAttendanceButtons();
        },
        (err) => {
            console.error(err);
            geoText.innerText = "GPS Access Denied. Turn on Location Services.";
            evaluateAttendanceButtons();
        },
        { enableHighAccuracy: true, timeout: 8000 }
    );
}

function evaluateAttendanceButtons() {
    const btnCheckIn = document.getElementById("btnCheckInAction");
    if (capturedSnapshotBlob && userLatitude !== null && userLongitude !== null) {
        btnCheckIn.disabled = false;
    } else {
        btnCheckIn.disabled = true;
    }
}

// ==========================================================================
// FACE REGISTRATION (CAPTURE 5 FACIAL ANGLES)
// ==========================================================================
function setupFaceRegistrationPanel() {
    const btnStart = document.getElementById("btnStartRegCamera");
    const video = document.getElementById("regWebcamStream");
    const canvas = document.getElementById("regSnapshotCanvas");
    const placeholder = document.getElementById("regCameraPlaceholder");
    
    const btnCapture = document.getElementById("btnCaptureRegAngle");
    const btnReset = document.getElementById("btnResetRegCaptures");
    const btnTrain = document.getElementById("btnUploadFaceRegister");
    const msg = document.getElementById("regFaceMessage");

    btnStart.addEventListener("click", async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 480, height: 360 } });
            activeRegStream = stream;
            video.srcObject = stream;
            
            placeholder.classList.add("hidden");
            video.classList.remove("hidden");
            btnCapture.classList.remove("hidden");
            btnReset.classList.remove("hidden");

        } catch (e) {
            alert("Unable to access camera device.");
        }
    });

    btnCapture.addEventListener("click", () => {
        if (!activeRegStream) return;
        if (registrationAngleBlobs.length >= 5) {
            alert("Already captured 5 required angles. Please reset or upload.");
            return;
        }

        canvas.width = video.videoWidth || 480;
        canvas.height = video.videoHeight || 360;
        canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob((blob) => {
            registrationAngleBlobs.push(blob);
            updateRegistrationThumbnails();
        }, "image/jpeg", 0.95);
    });

    btnReset.addEventListener("click", () => {
        registrationAngleBlobs = [];
        updateRegistrationThumbnails();
        msg.innerText = "";
    });

    btnTrain.addEventListener("click", async () => {
        msg.className = "form-message";
        msg.innerText = "Sending images and training biometric profile...";
        btnTrain.disabled = true;

        if (registrationAngleBlobs.length !== 5) {
            msg.className = "form-message error";
            msg.innerText = "Please capture exactly 5 snaps.";
            btnTrain.disabled = false;
            return;
        }

        const formData = new FormData();
        registrationAngleBlobs.forEach((blob, idx) => {
            const file = new File([blob], `angle_${idx + 1}.jpg`, { type: "image/jpeg" });
            formData.append("images", file);
        });

        try {
            const response = await fetch(`${BASE_URL}/employee/register-face/${employeeId}`, {
                method: "POST",
                headers: getHeaders(),
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                msg.className = "form-message error";
                msg.innerText = data.detail || "Training failed. Capture clear high resolution faces.";
                btnTrain.disabled = false;
                return;
            }

            msg.className = "form-message success";
            msg.innerText = "Biometrics registered successfully! You can now mark attendance.";
            
            registrationAngleBlobs = [];
            updateRegistrationThumbnails();
            
        } catch (e) {
            msg.className = "form-message error";
            msg.innerText = "Network training exception.";
            btnTrain.disabled = false;
        }
    });
}

function updateRegistrationThumbnails() {
    const slots = document.querySelectorAll(".thumb-slot");
    const countEl = document.getElementById("capturedAngleCount");
    const btnTrain = document.getElementById("btnUploadFaceRegister");

    countEl.innerText = registrationAngleBlobs.length;

    slots.forEach((slot, idx) => {
        const blob = registrationAngleBlobs[idx];
        if (blob) {
            slot.classList.remove("empty");
            slot.classList.add("captured");
            const url = URL.createObjectURL(blob);
            slot.innerHTML = `<img src="${url}">`;
        } else {
            slot.classList.remove("captured");
            slot.classList.add("empty");
            slot.innerHTML = `<span>Angle ${idx + 1}</span>`;
        }
    });

    if (registrationAngleBlobs.length === 5) {
        btnTrain.disabled = false;
    } else {
        btnTrain.disabled = true;
    }
}

// ==========================================================================
// MY PAYROLL HISTORY
// ==========================================================================
async function fetchPayrollHistory() {
    const tableBody = document.getElementById("payrollTableBody");
    tableBody.innerHTML = `<tr><td colspan="9" class="text-center">Loading payroll database logs...</td></tr>`;

    try {
        const response = await fetch(`${BASE_URL}/payroll/${employeeId}`, {
            headers: getHeaders()
        });

        if (!response.ok) throw new Error();
        const records = await response.json();

        tableBody.innerHTML = "";

        if (records.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="9" class="text-center">No payroll summaries found.</td></tr>`;
            return;
        }

        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

        records.forEach(rec => {
            const row = document.createElement("tr");

            const pdfUrl = `${BASE_URL}/payroll/salary-slip/${employeeId}/${rec.month}/${rec.year}`;

            row.innerHTML = `
                <td><strong>${monthNames[rec.month - 1]}</strong></td>
                <td>${rec.year}</td>
                <td>₹${rec.basic_salary.toLocaleString()}</td>
                <td>${rec.present_days}</td>
                <td>${rec.absent_days}</td>
                <td class="text-danger">-₹${rec.deduction.toLocaleString()}</td>
                <td class="text-success">+₹${rec.bonus.toLocaleString()}</td>
                <td><strong>₹${rec.net_salary.toLocaleString()}</strong></td>
                <td><a href="${pdfUrl}" target="_blank" class="download-link"><i class="fa-solid fa-file-pdf"></i> PDF Slip</a></td>
            `;
            tableBody.appendChild(row);
        });

    } catch (e) {
        tableBody.innerHTML = `<tr><td colspan="9" class="text-center" style="color: #EF4444;">Failed to sync salary data.</td></tr>`;
    }
}

// ==========================================================================
// PROFILE MANAGEMENT VIEW
// ==========================================================================
async function fetchProfileDetails() {
    try {
        const response = await fetch(`${BASE_URL}/employee/${employeeId}`, {
            headers: getHeaders()
        });
        if (!response.ok) return;
        const emp = await response.json();

        document.getElementById("profileEmpId").innerText = emp.employee_id;
        document.getElementById("profileEmpName").innerText = emp.full_name;
        document.getElementById("profileEmpEmail").innerText = emp.email;
        document.getElementById("profileEmpPhone").innerText = emp.phone;
        document.getElementById("profileEmpDept").innerText = emp.department;
        document.getElementById("profileEmpDesg").innerText = emp.designation;
        document.getElementById("profileEmpSalary").innerText = `₹${emp.salary.toLocaleString()}`;

    } catch (e) {
        console.error(e);
    }
}

// ==========================================================================
// ACCOUNT SETTINGS PANEL (RESET PASSWORD)
// ==========================================================================
function setupSettingsPanel() {
    const form = document.getElementById("changePasswordForm");
    const msg = document.getElementById("changePasswordMessage");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        msg.className = "form-message";
        msg.innerText = "";

        const oldPass = document.getElementById("changeOldPassword").value;
        const newPass = document.getElementById("changeNewPassword").value;
        const confirmPass = document.getElementById("changeConfirmNewPassword").value;

        if (newPass !== confirmPass) {
            msg.className = "form-message error";
            msg.innerText = "Confirm password mismatch.";
            return;
        }

        try {
            const profileResponse = await fetch(`${BASE_URL}/employee/${employeeId}`, {
                headers: getHeaders()
            });
            if (!profileResponse.ok) return;
            const emp = await profileResponse.json();

            const payload = {
                email: emp.email,
                old_password: oldPass,
                new_password: newPass
            };

            const response = await fetch(`${BASE_URL}/employee/change-password`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok) {
                msg.className = "form-message error";
                msg.innerText = data.detail || "Failed to reset password.";
                return;
            }

            msg.className = "form-message success";
            msg.innerText = "Password updated successfully!";
            form.reset();

        } catch (error) {
            msg.className = "form-message error";
            msg.innerText = "Server error resetting password.";
        }
    });
}

// ==========================================================================
// SESSION LOGOUT CONTROL
// ==========================================================================
function setupLogout() {
    const handleLogout = (e) => {
        e.preventDefault();
        if (confirm("Confirm exit session?")) {
            stopAllCameras();
            localStorage.clear();
            window.location.href = "login.html";
        }
    };

    document.getElementById("employeeLogoutLink").addEventListener("click", handleLogout);
}
