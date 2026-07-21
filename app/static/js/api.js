/* ================================================================
   API Helper — api.js
   Centralised fetch wrapper with JWT auth headers & error handling
   ================================================================ */

const API_BASE = '';  // same origin (FastAPI serves frontend)

/**
 * Core fetch wrapper
 * @param {string} endpoint
 * @param {Object} options  — method, body, headers
 * @returns {Promise<any>}
 */
async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token');

  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  // Merge headers; allow caller to override
  const headers = { ...defaultHeaders, ...(options.headers || {}) };

  // If body is FormData, remove Content-Type (browser sets boundary)
  if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  const config = {
    method: options.method || 'GET',
    headers,
  };

  if (options.body) {
    config.body = (options.body instanceof FormData)
      ? options.body
      : JSON.stringify(options.body);
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, config);

    // Handle 401 — token expired/invalid
    if (response.status === 401) {
      Auth.logout();
      return null;
    }

    const contentType = response.headers.get('content-type');
    const isJson = contentType && contentType.includes('application/json');
    const data = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      const msg = (typeof data === 'object' && data.detail)
        ? data.detail
        : (typeof data === 'string' ? data : 'An error occurred.');
      throw new Error(msg);
    }

    return data;
  } catch (err) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      throw new Error('Cannot connect to server. Please check your connection.');
    }
    throw err;
  }
}

/* ── Convenience Methods ── */
const API = {
  /* ── Admin ── */
  adminLogin:     (body) => apiFetch('/admin/login',      { method: 'POST', body }),
  adminRegister:  (body) => apiFetch('/admin/register',   { method: 'POST', body }),

  /* ── Employee ── */
  employeeLogin:      (body) => apiFetch('/employee/login',          { method: 'POST', body }),
  changePassword:     (body) => apiFetch('/employee/change-password', { method: 'POST', body }),
  getAllEmployees:     ()     => apiFetch('/employee/all'),
  getEmployee:        (id)   => apiFetch(`/employee/${id}`),
  createEmployee:     (body) => apiFetch('/employee/create',         { method: 'POST', body }),
  updateEmployee:     (id, body) => apiFetch(`/employee/update/${id}`, { method: 'PUT', body }),
  deleteEmployee:     (id)   => apiFetch(`/employee/delete/${id}`,   { method: 'DELETE' }),
  registerFace:       (id, form) => apiFetch(`/employee/register-face/${id}`, { method: 'POST', body: form }),
  uploadProfilePhoto: (id, form) => apiFetch(`/employee/upload-profile-photo/${id}`, { method: 'POST', body: form }),
  assignShift:        (id, shiftId) => apiFetch(`/employee/assign-shift/${id}?shift_id=${shiftId}`, { method: 'PUT' }),

  /* ── Attendance ── */
  checkIn:     (form)  => apiFetch('/attendance/check-in',  { method: 'POST', body: form }),
  checkOut:    (form)  => apiFetch('/attendance/check-out', { method: 'POST', body: form }),

  /* ── Admin Attendance ── */
  attendanceList:     ()   => apiFetch('/admin/attendance-list'),
  employeeAttendance: (id) => apiFetch(`/admin/employee-attendance/${id}`),

  /* ── Calendar ── */
  getCalendar: (empId, year, month) => apiFetch(`/calendar/${empId}/${year}/${month}`),

  /* ── Dashboard ── */
  dashboardSummary:      ()   => apiFetch('/dashboard/summary'),
  dashboardDeptSummary:  ()   => apiFetch('/dashboard/department-summary'),
  dashboardMonthly:      ()   => apiFetch('/dashboard/monthly-attendance'),
  dashboardRecentEmps:   ()   => apiFetch('/dashboard/recent-employees'),
  dashboardTrend:        ()   => apiFetch('/dashboard/attendance-trend'),
  employeeDashboard:     (id) => apiFetch(`/employee-dashboard/${id}`),

  /* ── Leave ── */
  applyLeave:      (body)            => apiFetch('/leave/apply',             { method: 'POST', body }),
  allLeaves:       ()                => apiFetch('/leave/all'),
  employeeLeaves:  (id)              => apiFetch(`/leave/employee/${id}`),
  approveLeave:    (id, adminName)   => apiFetch(`/leave/approve/${id}?admin_name=${encodeURIComponent(adminName)}`, { method: 'PUT' }),
  rejectLeave:     (id, adminName, remarks) => apiFetch(`/leave/reject/${id}?admin_name=${encodeURIComponent(adminName)}&remarks=${encodeURIComponent(remarks)}`, { method: 'PUT' }),
  leaveBalance:    (id)              => apiFetch(`/leave/balance/${id}`),

  /* ── Payroll ── */
  generatePayroll: (empId, month, year) => apiFetch(`/payroll/generate?employee_id=${empId}&month=${month}&year=${year}`, { method: 'POST' }),
  getPayroll:      (empId)           => apiFetch(`/payroll/${empId}`),
  salarySlipUrl:   (empId, month, year) => `${API_BASE}/payroll/salary-slip/${empId}/${month}/${year}`,

  /* ── Department ── */
  allDepartments:    ()    => apiFetch('/department/all'),
  createDepartment:  (body)=> apiFetch('/department/create', { method: 'POST', body }),
  getDepartment:     (id)  => apiFetch(`/department/${id}`),

  /* ── Holiday ── */
  allHolidays:    ()    => apiFetch('/holiday/all'),
  createHoliday:  (body)=> apiFetch('/holiday/create', { method: 'POST', body }),
  deleteHoliday:  (id)  => apiFetch(`/holiday/${id}`,  { method: 'DELETE' }),

  /* ── Shift ── */
  allShifts:   ()    => apiFetch('/shift/all'),
  createShift: (body)=> apiFetch('/shift/create', { method: 'POST', body }),

  /* ── Office Settings ── */
  getOfficeSettings: ()    => apiFetch('/office/settings'),
  setupOffice:       (body)=> apiFetch('/office/setup', { method: 'POST', body }),

  /* ── Reports ── */
  reportDaily:      (date)          => apiFetch(`/reports/daily?report_date=${date}`),
  reportMonthly:    (year, month)   => apiFetch(`/reports/monthly?year=${year}&month=${month}`),
  reportDepts:      ()              => apiFetch('/reports/departments'),
  reportLateRank:   ()              => apiFetch('/reports/late-ranking'),
  reportEmployee:   (id)            => apiFetch(`/reports/employee/${id}`),
  excelReportUrl:   ()              => `${API_BASE}/reports/excel`,
  pdfReportUrl:     ()              => `${API_BASE}/reports/pdf`,
  monthlyPdfUrl:    (year, month)   => `${API_BASE}/reports/monthly/pdf?year=${year}&month=${month}`,
  empPdfUrl:        (id)            => `${API_BASE}/reports/employee/${id}/pdf`,

  /* ── Analytics ── */
  analyticsMonthly: ()  => apiFetch('/analytics/monthly-attendance'),
  analyticsDepts:   ()  => apiFetch('/analytics/department-distribution'),
  analyticsLeave:   ()  => apiFetch('/analytics/leave-statistics'),
  analyticsPayroll: ()  => apiFetch('/analytics/payroll-summary'),
  analyticsWeekly:  ()  => apiFetch('/analytics/weekly-attendance'),

  /* ── Notifications ── */
  getNotifications: (empId) => apiFetch(`/notification/${empId}`),
  markNotifRead:    (id)    => apiFetch(`/notification/read/${id}`, { method: 'PUT' }),

  /* ── Audit Logs ── */
  auditLogs: () => apiFetch('/audit/all'),

  /* ── Attendance Requests ── */
  applyAttendanceReq:   (body)       => apiFetch('/attendance-request/apply',          { method: 'POST', body }),
  allAttendanceReqs:    ()           => apiFetch('/attendance-request/all'),
  approveAttendanceReq: (id, body)   => apiFetch(`/attendance-request/approve/${id}`, { method: 'PUT', body }),
  rejectAttendanceReq:  (id, body)   => apiFetch(`/attendance-request/reject/${id}`,  { method: 'PUT', body }),
};
