/* ================================================================
   admin.js — Complete Admin Dashboard Logic
   Connects every section to existing backend APIs
   ================================================================ */

document.addEventListener('DOMContentLoaded', async () => {

  // ── Auth Guard ──
  if (!Auth.requireAdmin()) return;

  // ── Set user info in UI ──
  const adminName  = Auth.getName();
  const adminEmail = Auth.getEmail();
  const initials   = adminName.charAt(0).toUpperCase();

  document.getElementById('topbarName').textContent        = adminName;
  document.getElementById('sidebarUserName').textContent   = adminName;
  document.getElementById('topbarAvatarInitial').textContent   = initials;
  document.getElementById('sidebarAvatarInitial').textContent  = initials;
  document.getElementById('profileName').textContent       = adminName;
  document.getElementById('profileEmail').textContent      = adminEmail;
  document.getElementById('profileAvatarBig').textContent  = initials;

  // ══════════════════════════════════════════════════════
  //  SIDEBAR NAVIGATION
  // ══════════════════════════════════════════════════════
  const navItems   = document.querySelectorAll('.nav-item[data-section]');
  const sections   = document.querySelectorAll('.page-section');
  const topbarTitle = document.getElementById('topbarTitle');

  const sectionTitles = {
    'sec-dashboard':      'Dashboard',
    'sec-employees':      'Employee Management',
    'sec-create-employee':'Add New Employee',
    'sec-departments':    'Departments',
    'sec-shifts':         'Shift Management',
    'sec-face-reg':       'Face Registration',
    'sec-attendance':     'Attendance Logs',
    'sec-att-requests':   'Attendance Requests',
    'sec-leaves':         'Leave Requests',
    'sec-payroll':        'Payroll Management',
    'sec-reports':        'Reports',
    'sec-analytics':      'Analytics',
    'sec-holidays':       'Holiday Management',
    'sec-office':         'Office Settings',
    'sec-notifications':  'Notifications',
    'sec-audit':          'Audit Logs',
    'sec-profile':        'Admin Profile',
  };

  // Section load callbacks
  const sectionLoaders = {
    'sec-dashboard':     loadDashboard,
    'sec-employees':     loadEmployees,
    'sec-departments':   loadDepartments,
    'sec-shifts':        loadShifts,
    'sec-face-reg':      loadFaceRegSection,
    'sec-attendance':    loadAttendance,
    'sec-att-requests':  loadAttRequests,
    'sec-leaves':        loadLeaves,
    'sec-payroll':       loadPayrollSection,
    'sec-reports':       () => {},
    'sec-analytics':     loadAnalytics,
    'sec-holidays':      loadHolidays,
    'sec-office':        loadOfficeSettings,
    'sec-notifications': () => {},
    'sec-audit':         loadAuditLogs,
    'sec-profile':       () => {},
  };

  function switchSection(targetId) {
    navItems.forEach(i => i.classList.remove('active'));
    sections.forEach(s => s.classList.remove('active'));

    const target = document.getElementById(targetId);
    if (target) target.classList.add('active');

    const navItem = document.querySelector(`[data-section="${targetId}"]`);
    if (navItem) navItem.classList.add('active');

    topbarTitle.textContent = sectionTitles[targetId] || 'Dashboard';

    // Call section-specific loader
    if (sectionLoaders[targetId]) sectionLoaders[targetId]();

    // Close sidebar on mobile
    closeSidebar();
  }

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      switchSection(item.dataset.section);
    });
  });

  // Quick action shortcuts
  document.getElementById('btnGoAttendance').onclick = () => switchSection('sec-attendance');
  document.getElementById('btnGoLeaves').onclick     = () => switchSection('sec-leaves');
  document.getElementById('btnGoAddEmployee').onclick = () => switchSection('sec-create-employee');
  document.getElementById('topbarNotifBtn').onclick  = () => switchSection('sec-notifications');
  document.getElementById('topbarProfile').onclick   = () => switchSection('sec-profile');

  // ══════════════════════════════════════════════════════
  //  MOBILE SIDEBAR
  // ══════════════════════════════════════════════════════
  const sidebar        = document.getElementById('sidebar');
  const overlay        = document.getElementById('sidebarOverlay');
  const hamburger      = document.getElementById('hamburgerBtn');

  hamburger.onclick = () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('show');
  };
  function closeSidebar() {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
  }
  overlay.onclick = closeSidebar;

  // ══════════════════════════════════════════════════════
  //  LOGOUT
  // ══════════════════════════════════════════════════════
  document.getElementById('btnSidebarLogout').onclick  = logout;
  document.getElementById('btnProfileLogout').onclick  = logout;
  async function logout() {
    const ok = await Confirm.show({ title: 'Sign Out', text: 'Are you sure you want to log out?', confirmText: 'Sign Out', type: 'danger' });
    if (ok) Auth.logout();
  }

  // ══════════════════════════════════════════════════════
  //  SHARED DATA (cached after first load)
  // ══════════════════════════════════════════════════════
  let allEmployees   = [];
  let allDepartments = [];
  let allShifts      = [];
  let allLeaves      = [];
  let allAuditLogs   = [];
  let allAttendance  = [];

  // ══════════════════════════════════════════════════════
  //  SECTION: DASHBOARD
  // ══════════════════════════════════════════════════════
  let chartsInitialized = false;
  let chartInstances    = {};

  async function loadDashboard() {
    try {
      // Summary stats
      const [summary, depts, monthly, weekly, payroll, recentLeaves, attendList] = await Promise.allSettled([
        API.dashboardSummary(),
        API.dashboardDeptSummary(),
        API.analyticsMonthly(),
        API.analyticsWeekly(),
        API.analyticsPayroll(),
        API.allLeaves(),
        API.attendanceList(),
      ]);

      // Stats cards
      if (summary.value) {
        const d = summary.value;
        document.getElementById('dashTotalEmp').textContent      = d.total_employees ?? d.total_employee ?? '—';
        document.getElementById('dashPresentToday').textContent  = d.present_today   ?? '—';
        document.getElementById('dashLateToday').textContent     = d.late_today      ?? '—';
        document.getElementById('dashAbsentToday').textContent   = d.absent_today    ?? '—';
        document.getElementById('dashDepts').textContent         = d.total_departments ?? allDepartments.length ?? '—';
        const pct = d.attendance_percentage ?? d.attendance_pct ?? 0;
        document.getElementById('dashAttendancePct').textContent = Math.round(pct) + '%';
      }

      // Recent Attendance table
      if (attendList.value) {
        const rows = (attendList.value.slice ? attendList.value : attendList.value.records || []).slice(0, 8);
        const tbody = document.getElementById('dashRecentAttBody');
        tbody.innerHTML = rows.length
          ? rows.map(r => `
            <tr>
              <td><div class="emp-cell"><div class="emp-avatar">${(r.employee_name||'?')[0].toUpperCase()}</div><div><div class="emp-name">${r.employee_name||'—'}</div><div class="emp-sub">${r.employee_id||''}</div></div></div></td>
              <td>${Fmt.date(r.date)}</td>
              <td>${Fmt.badge(r.status||'present')}</td>
              <td>${Fmt.time(r.check_in_time||r.check_in||'')}</td>
            </tr>`).join('')
          : '<tr><td colspan="4" class="text-center" style="padding:2rem;color:var(--text-muted);">No attendance records</td></tr>';
      }

      // Recent Leaves table
      if (recentLeaves.value) {
        const rows = (Array.isArray(recentLeaves.value) ? recentLeaves.value : []).slice(0, 6);
        const tbody = document.getElementById('dashRecentLeaveBody');
        tbody.innerHTML = rows.length
          ? rows.map(r => `
            <tr>
              <td>${r.employee_name||r.employee_id||'—'}</td>
              <td><span class="badge badge-info">${r.leave_type||'—'}</span></td>
              <td>${Fmt.badge(r.status)}</td>
              <td>${r.total_days||'—'}</td>
            </tr>`).join('')
          : '<tr><td colspan="4" class="text-center" style="padding:2rem;color:var(--text-muted);">No leave requests</td></tr>';
      }

      // Charts — destroy old instances before re-creating to avoid canvas reuse errors
      if (!chartsInitialized) {
        // Destroy any existing chart instances first
        Object.values(chartInstances).forEach(c => { try { c.destroy(); } catch(e) {} });
        chartInstances = {};
        initDashboardCharts(monthly.value, depts.value, weekly.value, payroll.value);
        chartsInitialized = true;
      } else {
        // Refresh charts with new data each time dashboard is loaded
        Object.values(chartInstances).forEach(c => { try { c.destroy(); } catch(e) {} });
        chartInstances = {};
        chartsInitialized = false;
        initDashboardCharts(monthly.value, depts.value, weekly.value, payroll.value);
        chartsInitialized = true;
      }

    } catch (err) {
      console.error('Dashboard load error:', err);
    }
  }

  function initDashboardCharts(monthly, depts, weekly, payroll) {
    const chartDefaults = {
      color: '#94A3B8',
      borderColor: 'rgba(255,255,255,0.06)',
      font: { family: 'Inter', size: 11 }
    };
    Chart.defaults.color = chartDefaults.color;
    Chart.defaults.font  = chartDefaults.font;

    // Monthly Attendance — backend returns {month: int, attendance: count}
    const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const monthlyData = Array.isArray(monthly) ? monthly : [];
    const ctx1 = document.getElementById('chartMonthlyAttendance');
    if (ctx1) {
      chartInstances.monthly = new Chart(ctx1, {
        type: 'line',
        data: {
          labels: monthlyData.map(m => {
            const mNum = m.month || m.label || m.name;
            return (typeof mNum === 'number') ? MONTH_NAMES[mNum - 1] : (mNum || '');
          }),
          datasets: [{
            label: 'Attendance',
            data: monthlyData.map(m => m.attendance || m.present || m.count || m.value || 0),
            borderColor: '#3B82F6',
            backgroundColor: 'rgba(59,130,246,0.12)',
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#3B82F6',
            pointRadius: 4,
          }]
        },
        options: { responsive: true, plugins: { legend: { display: false } }, scales: { x: { grid: { color: 'rgba(255,255,255,0.04)' } }, y: { grid: { color: 'rgba(255,255,255,0.04)' }, beginAtZero: true } } }
      });
    }

    // Dept Distribution Doughnut — backend returns {department: str, employees: count}
    const deptData = Array.isArray(depts) ? depts : [];
    const ctx2 = document.getElementById('chartDeptDist');
    if (ctx2) {
      const colors = ['#3B82F6','#10B981','#F59E0B','#EF4444','#8B5CF6','#06B6D4','#6366F1','#EC4899'];
      chartInstances.depts = new Chart(ctx2, {
        type: 'doughnut',
        data: {
          labels: deptData.map(d => d.department || d.department_name || d.name || ''),
          datasets: [{
            data: deptData.map(d => d.employees || d.count || d.employee_count || 0),
            backgroundColor: colors,
            borderWidth: 0,
          }]
        },
        options: { responsive: true, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, padding: 14 } } }, cutout: '65%' }
      });
    }

    // Weekly Attendance Bar — backend returns {date: str, attendance: count}
    const weeklyData = Array.isArray(weekly) ? weekly : [];
    const ctx3 = document.getElementById('chartWeeklyAttendance');
    if (ctx3) {
      chartInstances.weekly = new Chart(ctx3, {
        type: 'bar',
        data: {
          labels: weeklyData.map(w => {
            const raw = w.date || w.day || w.label || '';
            if (!raw) return '';
            try { return new Date(raw).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }); }
            catch { return raw; }
          }),
          datasets: [{
            label: 'Attendance',
            data: weeklyData.map(w => w.attendance || w.present || w.count || w.value || 0),
            backgroundColor: 'rgba(16,185,129,0.7)',
            borderRadius: 6,
          }]
        },
        options: { responsive: true, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { grid: { color: 'rgba(255,255,255,0.04)' }, beginAtZero: true } } }
      });
    }

    // Payroll Summary Bar
    const payData = Array.isArray(payroll) ? payroll : [];
    const ctx4 = document.getElementById('chartPayrollSummary');
    if (ctx4) {
      chartInstances.payroll = new Chart(ctx4, {
        type: 'bar',
        data: {
          labels: payData.map(p => p.month || p.label || ''),
          datasets: [{
            label: 'Net Salary',
            data: payData.map(p => p.net_salary || p.total || p.value || 0),
            backgroundColor: 'rgba(245,158,11,0.7)',
            borderRadius: 6,
          }]
        },
        options: { responsive: true, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { grid: { color: 'rgba(255,255,255,0.04)' }, beginAtZero: true } } }
      });
    }
  }

  // ══════════════════════════════════════════════════════
  //  SECTION: EMPLOYEES
  // ══════════════════════════════════════════════════════
  let empPaginator = null;

  async function loadEmployees() {
    try {
      const [employees, departments] = await Promise.all([API.getAllEmployees(), API.allDepartments()]);
      allEmployees   = Array.isArray(employees)   ? employees   : [];
      allDepartments = Array.isArray(departments) ? departments : [];

      // Populate dept filter
      const deptFilter = document.getElementById('empDeptFilter');
      deptFilter.innerHTML = '<option value="">All Departments</option>' +
        allDepartments.map(d => `<option value="${d.id}">${d.department_name}</option>`).join('');

      renderEmployeeTable(allEmployees);
    } catch (err) {
      Toast.error('Failed to load employees: ' + err.message);
    }
  }

  function deptName(id) {
    const d = allDepartments.find(d => d.id === id);
    return d ? d.department_name : id || '—';
  }

  function renderEmployeeTable(data) {
    const container = document.getElementById('empTable').parentElement.parentElement;
    empPaginator = new Paginator({
      data,
      container,
      pageSize: 10,
      renderFn(page) {
        const tbody = document.getElementById('empTableBody');
        if (!page.length) {
          tbody.innerHTML = '<tr><td colspan="8" class="text-center" style="padding:3rem;color:var(--text-muted);">No employees found.</td></tr>';
          return;
        }
        tbody.innerHTML = page.map(e => `
          <tr>
            <td>
              <div class="emp-cell">
                <div class="emp-avatar">${e.full_name[0].toUpperCase()}</div>
                <div>
                  <div class="emp-name">${e.full_name}</div>
                  <div class="emp-sub">${e.email}</div>
                </div>
              </div>
            </td>
            <td><span style="color:var(--blue);font-weight:600;font-size:var(--fs-xs);">${e.employee_id}</span></td>
            <td>${deptName(e.department_id)}</td>
            <td>${e.designation}</td>
            <td>${Fmt.currency(e.salary)}</td>
            <td>${e.face_registered ? '<span class="badge badge-success"><i class="fa-solid fa-check"></i> Registered</span>' : '<span class="badge badge-warning">Pending</span>'}</td>
            <td>${e.is_active ? '<span class="badge badge-success">Active</span>' : '<span class="badge badge-muted">Inactive</span>'}</td>
            <td>
              <div class="actions-row">
                <button class="btn btn-outline btn-sm" onclick="editEmployee('${e.employee_id}')"><i class="fa-solid fa-pen"></i></button>
                <button class="btn btn-outline btn-sm" onclick="registerFaceForEmp('${e.employee_id}')"><i class="fa-solid fa-face-viewfinder"></i></button>
                <button class="btn btn-danger btn-sm" onclick="deleteEmployee('${e.employee_id}','${e.full_name}')"><i class="fa-solid fa-trash"></i></button>
              </div>
            </td>
          </tr>`).join('');
      }
    });
    empPaginator.render();
  }

  // Employee Search & Filter
  let empSearchTimeout;
  document.getElementById('empSearchInput').addEventListener('input', function () {
    clearTimeout(empSearchTimeout);
    empSearchTimeout = setTimeout(() => filterEmployees(), 300);
  });
  document.getElementById('empDeptFilter').addEventListener('change', filterEmployees);

  function filterEmployees() {
    const query  = document.getElementById('empSearchInput').value;
    const deptId = document.getElementById('empDeptFilter').value;
    let filtered = filterTable(allEmployees, query, ['full_name', 'email', 'employee_id', 'designation']);
    if (deptId) filtered = filtered.filter(e => String(e.department_id) === deptId);
    renderEmployeeTable(filtered);
  }

  // Edit Employee
  window.editEmployee = function (empId) {
    const emp = allEmployees.find(e => e.employee_id === empId);
    if (!emp) return;

    document.getElementById('editEmpId').value          = emp.employee_id;
    document.getElementById('editEmpName').value        = emp.full_name;
    document.getElementById('editEmpPhone').value       = emp.phone;
    document.getElementById('editEmpDesignation').value = emp.designation;
    document.getElementById('editEmpSalary').value      = emp.salary;
    document.getElementById('editEmpActive').value      = String(emp.is_active);

    // Populate dept select
    const sel = document.getElementById('editEmpDept');
    sel.innerHTML = allDepartments.map(d => `<option value="${d.id}" ${d.id === emp.department_id ? 'selected' : ''}>${d.department_name}</option>`).join('');

    document.getElementById('editEmpModal').classList.add('active');
  };

  document.getElementById('closeEditEmpModal').onclick = () =>
    document.getElementById('editEmpModal').classList.remove('active');

  document.getElementById('editEmpForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btnSaveEditEmp');
    setButtonLoading(btn, true);
    try {
      const empId = document.getElementById('editEmpId').value;
      const body = {
        full_name:    document.getElementById('editEmpName').value,
        phone:        document.getElementById('editEmpPhone').value,
        department_id: parseInt(document.getElementById('editEmpDept').value),
        designation:  document.getElementById('editEmpDesignation').value,
        salary:       parseFloat(document.getElementById('editEmpSalary').value),
        is_active:    document.getElementById('editEmpActive').value === 'true',
      };
      await API.updateEmployee(empId, body);
      Toast.success('Employee updated successfully!');
      document.getElementById('editEmpModal').classList.remove('active');
      await loadEmployees();
    } catch (err) {
      Toast.error('Update failed: ' + err.message);
    } finally {
      setButtonLoading(btn, false, '<i class="fa-solid fa-floppy-disk"></i> Save Changes');
    }
  });

  // Delete Employee
  window.deleteEmployee = async function (empId, name) {
    const ok = await Confirm.show({ title: `Delete ${name}?`, text: 'This will permanently remove the employee and all their data.', confirmText: 'Delete', type: 'danger' });
    if (!ok) return;
    try {
      await API.deleteEmployee(empId);
      Toast.success('Employee deleted.');
      await loadEmployees();
    } catch (err) {
      Toast.error(err.message);
    }
  };

  // Register face for employee (redirect to face section)
  window.registerFaceForEmp = function (empId) {
    switchSection('sec-face-reg');
    setTimeout(() => {
      const sel = document.getElementById('faceRegEmpSelect');
      if (sel) sel.value = empId;
    }, 200);
  };

  // ══════════════════════════════════════════════════════
  //  SECTION: CREATE EMPLOYEE
  // ══════════════════════════════════════════════════════
  let lastCreatedEmpId = null;

  async function loadCreateEmployeeForm() {
    if (allDepartments.length === 0) {
      allDepartments = await API.allDepartments() || [];
    }
    const sel = document.getElementById('cEmpDept');
    sel.innerHTML = '<option value="">Select Department</option>' +
      allDepartments.map(d => `<option value="${d.id}">${d.department_name}</option>`).join('');
  }

  // Load when switching to add-employee section
  const origAddLoader = sectionLoaders['sec-create-employee'];
  sectionLoaders['sec-create-employee'] = loadCreateEmployeeForm;

  document.getElementById('createEmpForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btnCreateEmp');
    setButtonLoading(btn, true);
    try {
      const body = {
        full_name:        document.getElementById('cEmpName').value,
        email:            document.getElementById('cEmpEmail').value,
        phone:            document.getElementById('cEmpPhone').value,
        gender:           document.getElementById('cEmpGender').value,
        dob:              document.getElementById('cEmpDob').value,
        blood_group:      document.getElementById('cEmpBlood').value,
        address:          document.getElementById('cEmpAddress').value,
        emergency_contact:document.getElementById('cEmpEmergency').value,
        department_id:    parseInt(document.getElementById('cEmpDept').value),
        designation:      document.getElementById('cEmpDesignation').value,
        joining_date:     document.getElementById('cEmpJoining').value,
        salary:           parseFloat(document.getElementById('cEmpSalary').value),
      };
      const result = await API.createEmployee(body);
      lastCreatedEmpId = result.employee_id;
      document.getElementById('newEmpId').textContent       = result.employee_id;
      document.getElementById('newEmpPassword').textContent = result.temporary_password || '—';
      document.getElementById('createEmpSuccessModal').classList.add('active');
      document.getElementById('createEmpForm').reset();
      await loadEmployees(); // Refresh cache
    } catch (err) {
      Toast.error('Failed to create employee: ' + err.message);
    } finally {
      setButtonLoading(btn, false, '<i class="fa-solid fa-user-plus"></i> Create Employee Account');
    }
  });

  document.getElementById('btnCloseCreateSuccess').onclick = () =>
    document.getElementById('createEmpSuccessModal').classList.remove('active');

  document.getElementById('btnGoFaceReg').onclick = () => {
    document.getElementById('createEmpSuccessModal').classList.remove('active');
    switchSection('sec-face-reg');
    if (lastCreatedEmpId) {
      setTimeout(() => {
        const sel = document.getElementById('faceRegEmpSelect');
        if (sel) sel.value = lastCreatedEmpId;
      }, 300);
    }
  };

  // ══════════════════════════════════════════════════════
  //  SECTION: DEPARTMENTS
  // ══════════════════════════════════════════════════════
  async function loadDepartments() {
    try {
      allDepartments = await API.allDepartments() || [];
      renderDepts();
    } catch (err) {
      Toast.error('Failed to load departments: ' + err.message);
    }
  }

  function renderDepts() {
    const grid = document.getElementById('deptGrid');
    if (!allDepartments.length) {
      grid.innerHTML = '<div class="empty-state"><i class="fa-solid fa-building-circle-xmark"></i><p>No departments yet. Add your first department.</p></div>';
      return;
    }
    grid.innerHTML = allDepartments.map(d => `
      <div class="dept-card anim-entrance">
        <h4><i class="fa-solid fa-building" style="color:var(--blue);margin-right:0.4rem;"></i>${d.department_name}</h4>
        <div class="dept-code">${d.department_code || '—'}</div>
        <div class="dept-count">
          <span>${d.description ? Fmt.truncate(d.description, 40) : 'No description'}</span>
        </div>
      </div>`).join('');
  }

  document.getElementById('btnOpenAddDept').onclick = () =>
    document.getElementById('addDeptModal').classList.add('active');
  document.getElementById('closeAddDeptModal').onclick = () =>
    document.getElementById('addDeptModal').classList.remove('active');

  document.getElementById('addDeptForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btnCreateDept');
    setButtonLoading(btn, true);
    try {
      await API.createDepartment({
        department_name: document.getElementById('deptName').value,
        department_code: document.getElementById('deptCode').value,
        description:     document.getElementById('deptDesc').value,
      });
      Toast.success('Department created!');
      document.getElementById('addDeptModal').classList.remove('active');
      document.getElementById('addDeptForm').reset();
      await loadDepartments();
      // Refresh dashboard counts so the Departments card updates
      chartsInitialized = false;
      await loadDashboard();
    } catch (err) {
      Toast.error(err.message);
    } finally {
      setButtonLoading(btn, false, '<i class="fa-solid fa-plus"></i> Create Department');
    }
  });

  // ══════════════════════════════════════════════════════
  //  SECTION: SHIFTS
  // ══════════════════════════════════════════════════════
  async function loadShifts() {
    try {
      allShifts = await API.allShifts() || [];
      renderShifts();
    } catch (err) {
      Toast.error('Failed to load shifts: ' + err.message);
    }
  }

  function renderShifts() {
    const grid = document.getElementById('shiftsGrid');
    if (!allShifts.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;"><i class="fa-solid fa-clock"></i><p>No shifts defined yet.</p></div>
        <button class="btn btn-primary" id="btnAssignShiftFromEmpty" style="grid-column:1/-1;max-width:200px;">Assign Shift to Employee</button>`;
    } else {
      grid.innerHTML = allShifts.map(s => `
        <div class="shift-card anim-entrance">
          <h4><i class="fa-solid fa-clock" style="color:var(--blue);margin-right:0.4rem;"></i>${s.shift_name}</h4>
          <div class="shift-time"><i class="fa-solid fa-sun"></i>${Fmt.time(s.start_time)} — ${Fmt.time(s.end_time)}</div>
          <button class="btn btn-outline btn-sm" onclick="openAssignShift(${s.id})"><i class="fa-solid fa-user-tag"></i> Assign</button>
        </div>`).join('');
      grid.innerHTML += `<div class="shift-card" style="border-style:dashed;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.5rem;cursor:pointer;" id="btnAssignShiftCard">
        <i class="fa-solid fa-user-tag" style="color:var(--blue);font-size:1.5rem;"></i>
        <span style="font-size:var(--fs-sm);font-weight:500;">Assign Shift</span>
      </div>`;
      document.getElementById('btnAssignShiftCard').onclick = openAssignShiftModal;
    }
  }

  window.openAssignShift = (shiftId) => {
    openAssignShiftModal();
    setTimeout(() => {
      document.getElementById('assignShiftSelect').value = shiftId;
    }, 100);
  };

  function openAssignShiftModal() {
    const empSel = document.getElementById('assignShiftEmp');
    const shiftSel = document.getElementById('assignShiftSelect');
    empSel.innerHTML   = allEmployees.map(e => `<option value="${e.employee_id}">${e.full_name} (${e.employee_id})</option>`).join('');
    shiftSel.innerHTML = allShifts.map(s => `<option value="${s.id}">${s.shift_name}</option>`).join('');
    document.getElementById('assignShiftModal').classList.add('active');
  }

  document.getElementById('btnOpenAddShift').onclick     = () => document.getElementById('addShiftModal').classList.add('active');
  document.getElementById('closeAddShiftModal').onclick  = () => document.getElementById('addShiftModal').classList.remove('active');
  document.getElementById('closeAssignShiftModal').onclick = () => document.getElementById('assignShiftModal').classList.remove('active');

  document.getElementById('addShiftForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btnCreateShift');
    setButtonLoading(btn, true);
    try {
      await API.createShift({
        shift_name: document.getElementById('shiftName').value,
        start_time: document.getElementById('shiftStart').value,
        end_time:   document.getElementById('shiftEnd').value,
      });
      Toast.success('Shift created!');
      document.getElementById('addShiftModal').classList.remove('active');
      document.getElementById('addShiftForm').reset();
      await loadShifts();
    } catch (err) {
      Toast.error(err.message);
    } finally {
      setButtonLoading(btn, false, '<i class="fa-solid fa-plus"></i> Create Shift');
    }
  });

  document.getElementById('assignShiftForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btnAssignShift');
    setButtonLoading(btn, true);
    try {
      const empId   = document.getElementById('assignShiftEmp').value;
      const shiftId = document.getElementById('assignShiftSelect').value;
      await API.assignShift(empId, shiftId);
      Toast.success('Shift assigned successfully!');
      document.getElementById('assignShiftModal').classList.remove('active');
    } catch (err) {
      Toast.error(err.message);
    } finally {
      setButtonLoading(btn, false, '<i class="fa-solid fa-floppy-disk"></i> Assign Shift');
    }
  });

  // ══════════════════════════════════════════════════════
  //  SECTION: FACE REGISTRATION
  // ══════════════════════════════════════════════════════
  let faceImages = [];
  let currentFaceSlot = 0;

  async function loadFaceRegSection() {
    if (allEmployees.length === 0) allEmployees = await API.getAllEmployees() || [];
    const sel = document.getElementById('faceRegEmpSelect');
    sel.innerHTML = '<option value="">-- Select Employee --</option>' +
      allEmployees.map(e => `<option value="${e.employee_id}">${e.full_name} (${e.employee_id})</option>`).join('');
    renderFaceSlots();
  }

  function renderFaceSlots() {
    const grid = document.getElementById('faceSlotGrid');
    grid.innerHTML = '';
    faceImages = faceImages.length === 5 ? faceImages : new Array(5).fill(null);

    for (let i = 0; i < 5; i++) {
      const slot = document.createElement('div');
      slot.className = `face-slot ${faceImages[i] ? 'filled' : ''}`;
      slot.dataset.slot = i;
      if (faceImages[i]) {
        slot.innerHTML = `<span class="slot-num">${i+1}</span><img src="${URL.createObjectURL(faceImages[i])}" alt="Face ${i+1}">`;
      } else {
        slot.innerHTML = `<span class="slot-num">${i+1}</span><i class="fa-solid fa-camera"></i><span class="slot-label">Click to upload</span>`;
        slot.addEventListener('click', () => {
          currentFaceSlot = i;
          document.getElementById('faceFileInput').click();
        });
      }
      grid.appendChild(slot);
    }
    updateFaceProgress();
  }

  function updateFaceProgress() {
    const filled = faceImages.filter(Boolean).length;
    const pct    = (filled / 5) * 100;
    const wrap   = document.getElementById('faceProgressWrap');
    const bar    = document.getElementById('faceProgressBar');
    const label  = document.getElementById('faceProgressLabel');
    wrap.style.display = 'block';
    bar.style.width    = pct + '%';
    label.textContent  = `${filled} of 5 images uploaded`;
  }

  document.getElementById('faceFileInput').addEventListener('change', function () {
    const file = this.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { Toast.warning('Please select an image file.'); return; }
    faceImages[currentFaceSlot] = file;
    this.value = '';
    renderFaceSlots();
  });

  document.getElementById('btnClearFaceSlots').onclick = () => {
    faceImages = new Array(5).fill(null);
    renderFaceSlots();
  };

  document.getElementById('btnRegisterFace').addEventListener('click', async () => {
    const empId = document.getElementById('faceRegEmpSelect').value;
    if (!empId) { Toast.warning('Please select an employee.'); return; }
    if (faceImages.filter(Boolean).length !== 5) { Toast.warning('Please upload exactly 5 images.'); return; }
    const btn = document.getElementById('btnRegisterFace');
    setButtonLoading(btn, true);
    try {
      const formData = new FormData();
      faceImages.forEach(img => formData.append('images', img));
      await API.registerFace(empId, formData);
      Toast.success('Face registered successfully!');
      faceImages = new Array(5).fill(null);
      renderFaceSlots();
      await loadEmployees();
    } catch (err) {
      Toast.error('Face registration failed: ' + err.message);
    } finally {
      setButtonLoading(btn, false, '<i class="fa-solid fa-face-viewfinder"></i> Register Face');
    }
  });

  // ══════════════════════════════════════════════════════
  //  SECTION: ATTENDANCE
  // ══════════════════════════════════════════════════════
  let attPaginator = null;

  async function loadAttendance() {
    try {
      const data = await API.attendanceList();
      allAttendance = Array.isArray(data) ? data : (data.records || data.attendance || []);
      renderAttendanceTable(allAttendance);
    } catch (err) {
      Toast.error('Failed to load attendance: ' + err.message);
    }
  }

  function renderAttendanceTable(data) {
    const container = document.getElementById('attTable').closest('.table-panel');
    attPaginator = new Paginator({
      data, container, pageSize: 12,
      renderFn(page) {
        const tbody = document.getElementById('attTableBody');
        if (!page.length) {
          tbody.innerHTML = '<tr><td colspan="6" class="text-center" style="padding:3rem;color:var(--text-muted);">No attendance records found.</td></tr>';
          return;
        }
        tbody.innerHTML = page.map(r => `
          <tr>
            <td>
              <div class="emp-cell">
                <div class="emp-avatar">${(r.employee_name||'?')[0].toUpperCase()}</div>
                <div>
                  <div class="emp-name">${r.employee_name||'—'}</div>
                  <div class="emp-sub">${r.employee_id||''}</div>
                </div>
              </div>
            </td>
            <td>${Fmt.date(r.date)}</td>
            <td>${Fmt.time(r.check_in_time||r.check_in||'')}</td>
            <td>${Fmt.time(r.check_out_time||r.check_out||'')}</td>
            <td>${Fmt.badge(r.status||'present')}</td>
            <td>${Fmt.hours(r.working_hours)}</td>
          </tr>`).join('');
      }
    });
    attPaginator.render();
  }

  document.getElementById('btnRefreshAtt').onclick = loadAttendance;

  let attSearchTimeout2;
  document.getElementById('attSearchInput').addEventListener('input', function () {
    clearTimeout(attSearchTimeout2);
    attSearchTimeout2 = setTimeout(() => {
      const filtered = filterTable(allAttendance, this.value, ['employee_name', 'employee_id', 'status']);
      renderAttendanceTable(filtered);
    }, 300);
  });

  // ══════════════════════════════════════════════════════
  //  SECTION: ATTENDANCE REQUESTS
  // ══════════════════════════════════════════════════════
  let allAttReqs = [];

  async function loadAttRequests() {
    try {
      allAttReqs = await API.allAttendanceReqs() || [];
      renderAttRequests();
    } catch (err) {
      Toast.error('Failed to load attendance requests: ' + err.message);
    }
  }

  function renderAttRequests() {
    const tbody = document.getElementById('attReqTableBody');
    if (!allAttReqs.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-center" style="padding:3rem;color:var(--text-muted);">No attendance requests.</td></tr>';
      return;
    }
    tbody.innerHTML = allAttReqs.map(r => `
      <tr>
        <td>${r.employee_name || r.employee_id || '—'}</td>
        <td>${Fmt.date(r.date)}</td>
        <td>${Fmt.truncate(r.reason || r.remarks || '—', 40)}</td>
        <td>${Fmt.badge(r.status || 'pending')}</td>
        <td>
          ${r.status === 'pending' ? `
          <div class="actions-row">
            <button class="btn btn-success btn-sm" onclick="decideAttReq(${r.id},'approve')"><i class="fa-solid fa-check"></i> Approve</button>
            <button class="btn btn-danger btn-sm" onclick="decideAttReq(${r.id},'reject')"><i class="fa-solid fa-xmark"></i> Reject</button>
          </div>` : '—'}
        </td>
      </tr>`).join('');
  }

  window.decideAttReq = function (id, action) {
    document.getElementById('attReqDecideId').value     = id;
    document.getElementById('attReqDecideAction').value = action;
    document.getElementById('attReqDecideTitle').textContent = action === 'approve' ? 'Approve Request' : 'Reject Request';
    document.getElementById('btnConfirmAttReq').className = `btn w-100 ${action === 'approve' ? 'btn-success' : 'btn-danger'}`;
    document.getElementById('btnConfirmAttReq').innerHTML = `<i class="fa-solid fa-${action === 'approve' ? 'check' : 'xmark'}"></i> Confirm ${action === 'approve' ? 'Approval' : 'Rejection'}`;
    document.getElementById('attReqDecideModal').classList.add('active');
  };

  ['closeAttReqModal','closeAttReqModal2'].forEach(id => {
    document.getElementById(id).onclick = () => document.getElementById('attReqDecideModal').classList.remove('active');
  });

  document.getElementById('btnConfirmAttReq').onclick = async () => {
    const id     = document.getElementById('attReqDecideId').value;
    const action = document.getElementById('attReqDecideAction').value;
    const remarks = document.getElementById('attReqRemarks').value;
    const btn = document.getElementById('btnConfirmAttReq');
    setButtonLoading(btn, true);
    try {
      const body = { remarks };
      if (action === 'approve') await API.approveAttendanceReq(id, body);
      else                      await API.rejectAttendanceReq(id, body);
      Toast.success(`Request ${action}d successfully.`);
      document.getElementById('attReqDecideModal').classList.remove('active');
      await loadAttRequests();
    } catch (err) {
      Toast.error(err.message);
    } finally {
      setButtonLoading(btn, false);
    }
  };

  document.getElementById('btnRefreshAttReqs').onclick = loadAttRequests;

  // ══════════════════════════════════════════════════════
  //  SECTION: LEAVES
  // ══════════════════════════════════════════════════════
  let leavePaginator = null;

  async function loadLeaves() {
    try {
      allLeaves = await API.allLeaves() || [];
      filterAndRenderLeaves();
    } catch (err) {
      Toast.error('Failed to load leave requests: ' + err.message);
    }
  }

  function filterAndRenderLeaves() {
    const status = document.getElementById('leaveStatusFilter').value;
    const filtered = status ? allLeaves.filter(l => l.status === status) : allLeaves;
    renderLeaveTable(filtered);
  }

  function renderLeaveTable(data) {
    const container = document.getElementById('leaveTable').closest('.table-panel');
    leavePaginator = new Paginator({
      data, container, pageSize: 10,
      renderFn(page) {
        const tbody = document.getElementById('leaveTableBody');
        if (!page.length) {
          tbody.innerHTML = '<tr><td colspan="8" class="text-center" style="padding:3rem;color:var(--text-muted);">No leave requests found.</td></tr>';
          return;
        }
        tbody.innerHTML = page.map(l => `
          <tr>
            <td>
              <div class="emp-cell">
                <div class="emp-avatar">${(l.employee_name||'?')[0].toUpperCase()}</div>
                <div>
                  <div class="emp-name">${l.employee_name||'—'}</div>
                  <div class="emp-sub">${l.employee_id}</div>
                </div>
              </div>
            </td>
            <td><span class="badge badge-info">${l.leave_type}</span></td>
            <td>${Fmt.date(l.start_date)}</td>
            <td>${Fmt.date(l.end_date)}</td>
            <td><strong>${l.total_days}</strong></td>
            <td>${Fmt.truncate(l.reason||'—', 35)}</td>
            <td>${Fmt.badge(l.status)}</td>
            <td>
              ${l.status === 'pending' ? `
              <div class="actions-row">
                <button class="btn btn-success btn-sm" onclick="approveLeave(${l.id})"><i class="fa-solid fa-check"></i> Approve</button>
                <button class="btn btn-danger btn-sm" onclick="rejectLeave(${l.id})"><i class="fa-solid fa-xmark"></i> Reject</button>
              </div>` : `<span class="badge badge-muted">—</span>`}
            </td>
          </tr>`).join('');
      }
    });
    leavePaginator.render();
  }

  document.getElementById('leaveStatusFilter').addEventListener('change', filterAndRenderLeaves);
  document.getElementById('btnRefreshLeaves').onclick = loadLeaves;

  window.approveLeave = async function (id) {
    const ok = await Confirm.show({ title: 'Approve Leave?', text: 'Confirm approval of this leave request.', confirmText: 'Approve', type: 'danger' });
    if (!ok) return;
    try {
      await API.approveLeave(id, adminName);
      Toast.success('Leave approved!');
      await loadLeaves();
    } catch (err) {
      Toast.error(err.message);
    }
  };

  window.rejectLeave = async function (id) {
    const ok = await Confirm.show({ title: 'Reject Leave?', text: 'This leave request will be rejected.', confirmText: 'Reject', type: 'danger' });
    if (!ok) return;
    try {
      await API.rejectLeave(id, adminName, 'Rejected by Admin');
      Toast.success('Leave rejected.');
      await loadLeaves();
    } catch (err) {
      Toast.error(err.message);
    }
  };

  // ══════════════════════════════════════════════════════
  //  SECTION: PAYROLL
  // ══════════════════════════════════════════════════════
  async function loadPayrollSection() {
    if (allEmployees.length === 0) allEmployees = await API.getAllEmployees() || [];
    const sel = document.getElementById('payrollEmpSelect');
    sel.innerHTML = '<option value="">-- Select Employee --</option>' +
      allEmployees.map(e => `<option value="${e.employee_id}">${e.full_name} (${e.employee_id})</option>`).join('');
    // Set current month
    const now = new Date();
    document.getElementById('payrollMonth').value = now.getMonth() + 1;
  }

  document.getElementById('payrollForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn   = document.getElementById('btnGeneratePayroll');
    const empId = document.getElementById('payrollEmpSelect').value;
    const month = document.getElementById('payrollMonth').value;
    const year  = document.getElementById('payrollYear').value;
    if (!empId) { Toast.warning('Please select an employee.'); return; }
    setButtonLoading(btn, true);
    try {
      const data = await API.generatePayroll(empId, month, year);
      document.getElementById('slipEmpty').classList.add('hidden');
      document.getElementById('slipContent').classList.remove('hidden');
      document.getElementById('slipPeriod').textContent  = `${MONTHS[+month-1]} ${year}`;
      document.getElementById('slipEmpId').textContent   = data.employee_id;
      document.getElementById('slipBasic').textContent   = Fmt.currency(data.basic_salary);
      document.getElementById('slipPresent').textContent = data.present_days;
      document.getElementById('slipLate').textContent    = data.late_days;
      document.getElementById('slipHalf').textContent    = data.half_days;
      document.getElementById('slipAbsent').textContent  = data.absent_days;
      document.getElementById('slipDeduction').textContent = `-${Fmt.currency(data.deduction)}`;
      document.getElementById('slipBonus').textContent   = `+${Fmt.currency(data.bonus)}`;
      document.getElementById('slipNet').textContent     = Fmt.currency(data.net_salary);
      document.getElementById('slipDownloadLink').href   = API.salarySlipUrl(empId, month, year);
      Toast.success('Payroll generated!');
    } catch (err) {
      Toast.error('Payroll generation failed: ' + err.message);
    } finally {
      setButtonLoading(btn, false, '<i class="fa-solid fa-calculator"></i> Generate Payroll');
    }
  });

  document.getElementById('btnViewHistory').onclick = async () => {
    const empId = document.getElementById('payrollEmpSelect').value;
    if (!empId) { Toast.warning('Select an employee first.'); return; }
    try {
      const records = await API.getPayroll(empId) || [];
      const panel = document.getElementById('payrollHistoryPanel');
      const emp = allEmployees.find(e => e.employee_id === empId);
      document.getElementById('payrollHistoryEmpName').textContent = emp ? emp.full_name : empId;
      const tbody = document.getElementById('payrollHistoryBody');
      tbody.innerHTML = records.length
        ? records.map(r => `
          <tr>
            <td>${MONTHS[(r.month||1)-1]} ${r.year}</td>
            <td>${Fmt.currency(r.basic_salary)}</td>
            <td>${r.present_days}</td>
            <td style="color:var(--rose);">-${Fmt.currency(r.deductions)}</td>
            <td style="color:var(--emerald);">+${Fmt.currency(r.bonus)}</td>
            <td><strong>${Fmt.currency(r.net_salary)}</strong></td>
            <td><a href="${API.salarySlipUrl(empId, r.month, r.year)}" target="_blank" class="btn btn-outline btn-sm"><i class="fa-solid fa-file-pdf" style="color:var(--rose);"></i></a></td>
          </tr>`).join('')
        : '<tr><td colspan="7" class="text-center" style="padding:2rem;color:var(--text-muted);">No payroll history.</td></tr>';
      panel.style.display = 'block';
      panel.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      Toast.error(err.message);
    }
  };

  document.getElementById('btnClosePayHistory').onclick = () => {
    document.getElementById('payrollHistoryPanel').style.display = 'none';
  };

  // ══════════════════════════════════════════════════════
  //  SECTION: REPORTS
  // ══════════════════════════════════════════════════════
  const reportTypeEl   = document.getElementById('reportType');
  const reportDateGrp  = document.getElementById('reportDateGroup');
  const reportMonthGrp = document.getElementById('reportMonthGroup');
  const reportYearGrp  = document.getElementById('reportYearGroup');

  // Set defaults
  const today = new Date();
  document.getElementById('reportDate').value  = today.toISOString().split('T')[0];
  document.getElementById('reportMonth').value = today.getMonth() + 1;

  reportTypeEl.addEventListener('change', () => {
    const type = reportTypeEl.value;
    reportDateGrp.style.display  = type === 'daily'   ? 'block' : 'none';
    reportMonthGrp.style.display = type === 'monthly' ? 'block' : 'none';
    reportYearGrp.style.display  = type === 'monthly' ? 'block' : 'none';
    updateExportLinks();
  });

  function updateExportLinks() {
    const type  = reportTypeEl.value;
    const year  = document.getElementById('reportYear').value;
    const month = document.getElementById('reportMonth').value;
    document.getElementById('btnExportPDF').href   = type === 'monthly' ? API.monthlyPdfUrl(year, month) : API.pdfReportUrl();
    document.getElementById('btnExportExcel').href = API.excelReportUrl();
  }
  updateExportLinks();

  document.getElementById('btnLoadReport').onclick = async () => {
    const type  = reportTypeEl.value;
    const date  = document.getElementById('reportDate').value;
    const year  = document.getElementById('reportYear').value;
    const month = document.getElementById('reportMonth').value;
    updateExportLinks();
    try {
      let data = [];
      let headers = '';
      if (type === 'daily') {
        data    = await API.reportDaily(date) || [];
        headers = '<tr><th>Employee</th><th>Date</th><th>Status</th><th>Check In</th><th>Check Out</th><th>Hours</th></tr>';
      } else if (type === 'monthly') {
        data    = await API.reportMonthly(year, month) || [];
        headers = '<tr><th>Employee</th><th>Present</th><th>Late</th><th>Absent</th><th>Half Day</th><th>Leaves</th></tr>';
      } else if (type === 'departments') {
        data    = await API.reportDepts() || [];
        headers = '<tr><th>Department</th><th>Employee Count</th></tr>';
      } else if (type === 'late-ranking') {
        data    = await API.reportLateRank() || [];
        headers = '<tr><th>Employee</th><th>Late Count</th></tr>';
      }
      document.getElementById('reportTableHead').innerHTML = headers;
      renderReportRows(data, type);
    } catch (err) {
      Toast.error('Report load failed: ' + err.message);
    }
  };

  function renderReportRows(data, type) {
    const tbody = document.getElementById('reportTableBody');
    if (!data.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center" style="padding:3rem;color:var(--text-muted);">No records for selected criteria.</td></tr>';
      return;
    }
    if (type === 'daily') {
      tbody.innerHTML = data.map(r => `
        <tr>
          <td>${r.employee_name || r.employee_id || '—'}</td>
          <td>${Fmt.date(r.date)}</td>
          <td>${Fmt.badge(r.status)}</td>
          <td>${Fmt.time(r.check_in_time || r.check_in || '')}</td>
          <td>${Fmt.time(r.check_out_time || r.check_out || '')}</td>
          <td>${Fmt.hours(r.working_hours)}</td>
        </tr>`).join('');
    } else if (type === 'monthly') {
      tbody.innerHTML = data.map(r => `
        <tr>
          <td>${r.employee_name || r.employee_id || '—'}</td>
          <td><span class="badge badge-success">${r.present_days ?? '—'}</span></td>
          <td><span class="badge badge-warning">${r.late_days ?? '—'}</span></td>
          <td><span class="badge badge-danger">${r.absent_days ?? '—'}</span></td>
          <td>${r.half_days ?? '—'}</td>
          <td>${r.leave_days ?? '—'}</td>
        </tr>`).join('');
    } else if (type === 'departments') {
      tbody.innerHTML = data.map(r => `
        <tr>
          <td><strong>${r.department_name || r.department || r.name || '—'}</strong></td>
          <td>${r.employee_count || r.count || '—'}</td>
        </tr>`).join('');
    } else if (type === 'late-ranking') {
      tbody.innerHTML = data.map((r, i) => `
        <tr>
          <td><span style="color:var(--amber);font-weight:700;margin-right:0.5rem;">#${i+1}</span>${r.employee_name || r.employee_id || '—'}</td>
          <td><span class="badge badge-warning">${r.late_count || r.count || 0} times</span></td>
        </tr>`).join('');
    }
  }

  // ══════════════════════════════════════════════════════
  //  SECTION: ANALYTICS
  // ══════════════════════════════════════════════════════
  let analyticsLoaded = false;

  async function loadAnalytics() {
    if (analyticsLoaded) return;
    analyticsLoaded = true;

    try {
      const [monthly, depts, leave, payroll, weekly] = await Promise.allSettled([
        API.analyticsMonthly(),
        API.analyticsDepts(),
        API.analyticsLeave(),
        API.analyticsPayroll(),
        API.analyticsWeekly(),
      ]);

      const colors = ['#3B82F6','#10B981','#F59E0B','#EF4444','#8B5CF6','#06B6D4','#6366F1','#EC4899','#14B8A6','#F97316','#A855F7','#22C55E'];

      // Monthly line chart
      const mData = monthly.value || [];
      new Chart(document.getElementById('anlMonthly'), {
        type: 'line',
        data: {
          labels: mData.map(m => m.month || m.label || ''),
          datasets: [{
            label: 'Present', data: mData.map(m => m.present || m.count || m.value || 0),
            borderColor: '#3B82F6', backgroundColor: 'rgba(59,130,246,0.1)',
            fill: true, tension: 0.4, borderWidth: 2, pointRadius: 4,
          },{
            label: 'Absent', data: mData.map(m => m.absent || m.absent_count || 0),
            borderColor: '#EF4444', backgroundColor: 'rgba(239,68,68,0.08)',
            fill: true, tension: 0.4, borderWidth: 2, pointRadius: 4,
          }]
        },
        options: { responsive: true, plugins: { legend: { position: 'bottom' } }, scales: { x: { grid: { color: 'rgba(255,255,255,0.04)' } }, y: { grid: { color: 'rgba(255,255,255,0.04)' }, beginAtZero: true } } }
      });

      // Dept Doughnut
      const dData = depts.value || [];
      new Chart(document.getElementById('anlDepts'), {
        type: 'doughnut',
        data: {
          labels: dData.map(d => d.department || d.name || d.department_name || ''),
          datasets: [{ data: dData.map(d => d.count || d.employee_count || 0), backgroundColor: colors, borderWidth: 0 }]
        },
        options: { responsive: true, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, padding: 12 } } }, cutout: '60%' }
      });

      // Leave bar chart
      const lData = leave.value || [];
      new Chart(document.getElementById('anlLeave'), {
        type: 'bar',
        data: {
          labels: lData.map(l => l.leave_type || l.type || l.name || ''),
          datasets: [{ label: 'Leaves', data: lData.map(l => l.count || l.total || l.value || 0), backgroundColor: colors.slice(2, 6), borderRadius: 6 }]
        },
        options: { responsive: true, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { grid: { color: 'rgba(255,255,255,0.04)' }, beginAtZero: true } } }
      });

      // Payroll bar chart
      const pData = payroll.value || [];
      new Chart(document.getElementById('anlPayroll'), {
        type: 'bar',
        data: {
          labels: pData.map(p => p.month || p.label || ''),
          datasets: [{ label: 'Net Salary', data: pData.map(p => p.net_salary || p.total || p.value || 0), backgroundColor: 'rgba(16,185,129,0.7)', borderRadius: 6 }]
        },
        options: { responsive: true, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { grid: { color: 'rgba(255,255,255,0.04)' }, beginAtZero: true } } }
      });

      // Weekly bar chart
      const wData = weekly.value || [];
      new Chart(document.getElementById('anlWeekly'), {
        type: 'bar',
        data: {
          labels: wData.map(w => w.day || w.date || w.label || ''),
          datasets: [{
            label: 'Present', data: wData.map(w => w.present || w.count || w.value || 0),
            backgroundColor: 'rgba(99,102,241,0.7)', borderRadius: 6
          },{
            label: 'Absent', data: wData.map(w => w.absent || 0),
            backgroundColor: 'rgba(239,68,68,0.5)', borderRadius: 6
          }]
        },
        options: { responsive: true, plugins: { legend: { position: 'bottom' } }, scales: { x: { grid: { display: false } }, y: { grid: { color: 'rgba(255,255,255,0.04)' }, beginAtZero: true } } }
      });

    } catch (err) {
      console.error('Analytics error:', err);
    }
  }

  // ══════════════════════════════════════════════════════
  //  SECTION: HOLIDAYS
  // ══════════════════════════════════════════════════════
  let allHolidays = [];
  let calViewDate = new Date();

  async function loadHolidays() {
    try {
      allHolidays = await API.allHolidays() || [];
      renderHolidayList();
      renderHolidayCalendar();
    } catch (err) {
      Toast.error('Failed to load holidays: ' + err.message);
    }
  }

  function renderHolidayList() {
    const container = document.getElementById('holidayList');
    if (!allHolidays.length) {
      container.innerHTML = '<div class="empty-state"><i class="fa-solid fa-umbrella-beach"></i><p>No holidays added yet.</p></div>';
      return;
    }
    const sorted = [...allHolidays].sort((a, b) => new Date(a.holiday_date) - new Date(b.holiday_date));
    container.innerHTML = sorted.map(h => {
      const d = new Date(h.holiday_date);
      const day  = d.getDate().toString().padStart(2,'0');
      const mon  = d.toLocaleString('default',{ month:'short' }).toUpperCase();
      return `
        <div class="holiday-item">
          <div class="holiday-date-badge"><div class="hd-day">${day}</div>${mon}</div>
          <div class="holiday-info">
            <strong>${h.holiday_name}</strong>
            <small>${h.description || Fmt.date(h.holiday_date)}</small>
          </div>
          <button class="btn btn-danger btn-sm btn-icon" onclick="deleteHoliday(${h.id},'${h.holiday_name}')">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>`;
    }).join('');
  }

  function renderHolidayCalendar() {
    const y = calViewDate.getFullYear();
    const m = calViewDate.getMonth();
    document.getElementById('calMonthLabel').textContent = `${MONTHS[m]} ${y}`;

    const firstDay  = new Date(y, m, 1).getDay();
    const daysInMon = new Date(y, m+1, 0).getDate();
    const holidayDates = allHolidays.map(h => h.holiday_date ? h.holiday_date.split('T')[0] : '');

    const grid = document.getElementById('holidayCalGrid');
    grid.innerHTML = '';

    // Blank leading cells
    for (let i = 0; i < firstDay; i++) {
      grid.appendChild(Object.assign(document.createElement('div'), { className: 'cal-day empty' }));
    }

    const todayStr = new Date().toISOString().split('T')[0];
    for (let d = 1; d <= daysInMon; d++) {
      const dateStr = `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const isHol   = holidayDates.includes(dateStr);
      const isToday = dateStr === todayStr;
      const dow     = new Date(y, m, d).getDay();
      const isWkend = dow === 0 || dow === 6;

      const el = document.createElement('div');
      el.className = `cal-day ${isHol ? 'holiday' : ''} ${isToday ? 'today' : ''} ${isWkend && !isHol ? 'weekend' : ''}`;
      el.textContent = d;
      if (isHol) {
        const h = allHolidays.find(h => (h.holiday_date||'').startsWith(dateStr));
        el.title = h ? h.holiday_name : 'Holiday';
      }
      grid.appendChild(el);
    }
  }

  document.getElementById('calPrev').onclick = () => { calViewDate.setMonth(calViewDate.getMonth()-1); renderHolidayCalendar(); };
  document.getElementById('calNext').onclick = () => { calViewDate.setMonth(calViewDate.getMonth()+1); renderHolidayCalendar(); };

  document.getElementById('btnOpenAddHoliday').onclick  = () => document.getElementById('addHolidayModal').classList.add('active');
  document.getElementById('closeAddHolidayModal').onclick = () => document.getElementById('addHolidayModal').classList.remove('active');

  document.getElementById('addHolidayForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btnCreateHoliday');
    setButtonLoading(btn, true);
    try {
      await API.createHoliday({
        holiday_name: document.getElementById('holidayName').value,
        holiday_date: document.getElementById('holidayDate').value,
        description:  document.getElementById('holidayDesc').value,
      });
      Toast.success('Holiday added!');
      document.getElementById('addHolidayModal').classList.remove('active');
      document.getElementById('addHolidayForm').reset();
      await loadHolidays();
    } catch (err) {
      Toast.error(err.message);
    } finally {
      setButtonLoading(btn, false, '<i class="fa-solid fa-plus"></i> Add Holiday');
    }
  });

  window.deleteHoliday = async function (id, name) {
    const ok = await Confirm.show({ title: `Delete "${name}"?`, text: 'This holiday will be removed.', confirmText: 'Delete', type: 'danger' });
    if (!ok) return;
    try {
      await API.deleteHoliday(id);
      Toast.success('Holiday deleted.');
      await loadHolidays();
    } catch (err) {
      Toast.error(err.message);
    }
  };

  // ══════════════════════════════════════════════════════
  //  SECTION: OFFICE SETTINGS
  // ══════════════════════════════════════════════════════
  async function loadOfficeSettings() {
    try {
      const data = await API.getOfficeSettings();
      if (!data) return;
      document.getElementById('officeName').value      = data.office_name || '';
      document.getElementById('officeLat').value       = data.office_latitude || '';
      document.getElementById('officeLng').value       = data.office_longitude || '';
      document.getElementById('officeRadius').value    = data.office_radius || '';
      document.getElementById('officeStart').value     = data.office_start_time || '';
      document.getElementById('officeEnd').value       = data.office_end_time || '';
      document.getElementById('officeGrace').value     = data.grace_minutes || '';
      document.getElementById('officeWorkHours').value = data.working_hours || '';
      document.getElementById('officeWeekend').value   = data.weekend || '';
      Toast.info('Current settings loaded.');
    } catch {
      // settings might not exist yet
    }
  }

  document.getElementById('btnLoadOffice').onclick = loadOfficeSettings;

  document.getElementById('officeSettingsForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btnSaveOffice');
    setButtonLoading(btn, true);
    try {
      const body = {
        office_name:      document.getElementById('officeName').value,
        office_latitude:  parseFloat(document.getElementById('officeLat').value),
        office_longitude: parseFloat(document.getElementById('officeLng').value),
        office_radius:    parseInt(document.getElementById('officeRadius').value),
        office_start_time:document.getElementById('officeStart').value,
        office_end_time:  document.getElementById('officeEnd').value,
        grace_minutes:    parseInt(document.getElementById('officeGrace').value),
        working_hours:    parseFloat(document.getElementById('officeWorkHours').value),
        weekend:          document.getElementById('officeWeekend').value,
      };
      await API.setupOffice(body);
      Toast.success('Office settings saved!');
    } catch (err) {
      Toast.error('Save failed: ' + err.message);
    } finally {
      setButtonLoading(btn, false, '<i class="fa-solid fa-floppy-disk"></i> Save Settings');
    }
  });

  // ══════════════════════════════════════════════════════
  //  SECTION: NOTIFICATIONS
  // ══════════════════════════════════════════════════════
  document.getElementById('btnLoadNotifs').onclick = loadNotifications;
  document.getElementById('notifEmpIdInput').addEventListener('keydown', e => { if (e.key === 'Enter') loadNotifications(); });

  async function loadNotifications() {
    const empId = document.getElementById('notifEmpIdInput').value.trim();
    if (!empId) { Toast.warning('Enter employee ID.'); return; }
    try {
      const notifs = await API.getNotifications(empId) || [];
      renderNotifications(notifs);
      // Update badge
      const unread = notifs.filter(n => !n.is_read).length;
      const badge  = document.getElementById('navNotifBadge');
      const dot    = document.getElementById('notifDot');
      if (unread > 0) {
        badge.textContent = unread; badge.style.display = 'inline-block';
        dot.style.display = 'block';
      } else {
        badge.style.display = 'none'; dot.style.display = 'none';
      }
    } catch (err) {
      Toast.error(err.message);
    }
  }

  function renderNotifications(notifs) {
    const container = document.getElementById('notifList');
    if (!notifs.length) {
      container.innerHTML = '<div class="empty-state"><i class="fa-solid fa-bell-slash"></i><p>No notifications for this employee.</p></div>';
      return;
    }
    container.innerHTML = notifs.map(n => `
      <div class="notif-item ${!n.is_read ? 'unread' : ''}" onclick="markNotifRead(${n.id}, this)">
        <div class="notif-icon"><i class="fa-solid fa-bell"></i></div>
        <div class="notif-body">
          <strong>${n.title || 'Notification'}</strong>
          <p>${n.message || n.body || '—'}</p>
        </div>
        <span class="notif-time">${Fmt.date(n.created_at)}</span>
      </div>`).join('');
  }

  window.markNotifRead = async function (id, el) {
    try {
      await API.markNotifRead(id);
      el.classList.remove('unread');
    } catch {}
  };

  document.getElementById('btnMarkAllRead').onclick = async () => {
    const empId = document.getElementById('notifEmpIdInput').value.trim();
    if (!empId) { Toast.warning('Load notifications first.'); return; }
    const items = document.querySelectorAll('.notif-item.unread');
    for (const item of items) item.classList.remove('unread');
    Toast.info('All marked as read.');
  };

  // ══════════════════════════════════════════════════════
  //  SECTION: AUDIT LOGS
  // ══════════════════════════════════════════════════════
  let auditPaginator = null;

  async function loadAuditLogs() {
    try {
      allAuditLogs = await API.auditLogs() || [];
      renderAuditTable(allAuditLogs);
    } catch (err) {
      Toast.error('Failed to load audit logs: ' + err.message);
    }
  }

  function renderAuditTable(data) {
    const container = document.getElementById('auditTable').closest('.table-panel');
    auditPaginator = new Paginator({
      data, container, pageSize: 15,
      renderFn(page) {
        const tbody = document.getElementById('auditTableBody');
        if (!page.length) {
          tbody.innerHTML = '<tr><td colspan="5" class="text-center" style="padding:3rem;color:var(--text-muted);">No audit logs.</td></tr>';
          return;
        }
        tbody.innerHTML = page.map(log => {
          const actionClass = (log.action || '').toLowerCase();
          return `
            <tr>
              <td style="color:var(--text-muted);font-size:var(--fs-xs);white-space:nowrap;">${Fmt.date(log.timestamp || log.created_at)} ${log.timestamp ? new Date(log.timestamp).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}) : ''}</td>
              <td>${log.user_name || log.user || '—'}</td>
              <td><span class="audit-action-badge ${actionClass}">${log.action || '—'}</span></td>
              <td>${log.module || log.entity || '—'}</td>
              <td style="color:var(--text-secondary);font-size:var(--fs-xs);">${log.description || log.details || '—'}</td>
            </tr>`;
        }).join('');
      }
    });
    auditPaginator.render();
  }

  document.getElementById('btnRefreshAudit').onclick = loadAuditLogs;

  let auditSearchTimeout;
  document.getElementById('auditSearchInput').addEventListener('input', function () {
    clearTimeout(auditSearchTimeout);
    auditSearchTimeout = setTimeout(() => filterAudit(), 300);
  });
  document.getElementById('auditActionFilter').addEventListener('change', filterAudit);

  function filterAudit() {
    const q      = document.getElementById('auditSearchInput').value;
    const action = document.getElementById('auditActionFilter').value;
    let filtered = filterTable(allAuditLogs, q, ['user_name','user','description','module','action','entity','details']);
    if (action) filtered = filtered.filter(l => (l.action || '') === action);
    renderAuditTable(filtered);
  }

  // ══════════════════════════════════════════════════════
  //  CHANGE PASSWORD
  // ══════════════════════════════════════════════════════
  document.getElementById('changePassForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btnChangePass');
    setButtonLoading(btn, true);
    try {
      await API.changePassword({
        employee_id:  document.getElementById('cpEmpId').value,
        old_password: document.getElementById('cpOldPass').value,
        new_password: document.getElementById('cpNewPass').value,
      });
      Toast.success('Password changed successfully!');
      document.getElementById('changePassForm').reset();
    } catch (err) {
      Toast.error(err.message);
    } finally {
      setButtonLoading(btn, false, '<i class="fa-solid fa-key"></i> Update Password');
    }
  });

  // ══════════════════════════════════════════════════════
  //  INITIAL LOAD
  // ══════════════════════════════════════════════════════
  await loadDashboard();

  // Pre-load employees in background for fast navigation
  setTimeout(async () => {
    try {
      if (!allEmployees.length) allEmployees = await API.getAllEmployees() || [];
      if (!allDepartments.length) allDepartments = await API.allDepartments() || [];
    } catch {}
  }, 1500);

});
