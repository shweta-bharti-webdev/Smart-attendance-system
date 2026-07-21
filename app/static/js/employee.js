/* ================================================================
   employee.js — Complete Employee Dashboard Logic
   Connects all sections to existing backend APIs
   ================================================================ */

document.addEventListener('DOMContentLoaded', async () => {

  // ── Auth Guard ──
  if (!Auth.requireEmployee()) return;

  const empId   = Auth.getEmpId();
  const empName = Auth.getName();
  const initials = (empName || 'E').charAt(0).toUpperCase();

  // ── Populate UI identity ──
  document.getElementById('empTopbarName').textContent   = empName;
  document.getElementById('empSidebarName').textContent  = empName;
  document.getElementById('empSidebarId').textContent    = empId;
  document.getElementById('empSidebarAvatar').textContent   = initials;
  document.getElementById('empTopbarAvatar').textContent    = initials;
  document.getElementById('profileAvatarHero').textContent  = initials;

  // ══════════════════════════════════════════════════════
  //  SIDEBAR NAVIGATION
  // ══════════════════════════════════════════════════════
  const navItems    = document.querySelectorAll('.nav-item[data-section]');
  const sections    = document.querySelectorAll('.page-section');
  const topbarTitle = document.getElementById('topbarTitle');

  const sectionTitles = {
    'sec-dashboard':    'My Dashboard',
    'sec-checkin':      'Check In / Out',
    'sec-att-history':  'Attendance History',
    'sec-att-calendar': 'Attendance Calendar',
    'sec-att-request':  'Attendance Regularization',
    'sec-apply-leave':  'Apply Leave',
    'sec-leave-history':'Leave History',
    'sec-leave-balance':'Leave Balance',
    'sec-payroll':      'My Payslips',
    'sec-notifications':'Notifications',
    'sec-profile':      'My Profile',
  };

  const sectionLoaders = {
    'sec-dashboard':    loadEmpDashboard,
    'sec-checkin':      initCheckIn,
    'sec-att-history':  loadAttHistory,
    'sec-att-calendar': loadAttCalendar,
    'sec-att-request':  () => {},
    'sec-apply-leave':  () => {},
    'sec-leave-history':loadLeaveHistory,
    'sec-leave-balance':loadLeaveBalance,
    'sec-payroll':      loadPayroll,
    'sec-notifications':loadNotifications,
    'sec-profile':      loadProfile,
  };

  function switchSection(id) {
    navItems.forEach(i => i.classList.remove('active'));
    sections.forEach(s => s.classList.remove('active'));
    const target = document.getElementById(id);
    if (target) target.classList.add('active');
    const navItem = document.querySelector(`[data-section="${id}"]`);
    if (navItem) navItem.classList.add('active');
    topbarTitle.textContent = sectionTitles[id] || 'Portal';
    if (sectionLoaders[id]) sectionLoaders[id]();
    closeSidebar();
  }

  navItems.forEach(item =>
    item.addEventListener('click', e => { e.preventDefault(); switchSection(item.dataset.section); })
  );

  // Shortcuts
  document.getElementById('btnGotoCheckin').onclick       = () => switchSection('sec-checkin');
  document.getElementById('topbarNotifBtn').onclick       = () => switchSection('sec-notifications');
  document.getElementById('topbarProfile').onclick        = () => switchSection('sec-profile');
  document.getElementById('btnRefreshEmpAtt').onclick     = loadAttHistory;
  document.getElementById('btnRefreshLeaveHistory').onclick = loadLeaveHistory;
  document.getElementById('btnRefreshNotifs').onclick     = loadNotifications;

  // ── Mobile Sidebar ──
  const sidebar  = document.getElementById('sidebar');
  const overlay  = document.getElementById('sidebarOverlay');
  document.getElementById('hamburgerBtn').onclick = () => { sidebar.classList.toggle('open'); overlay.classList.toggle('show'); };
  function closeSidebar() { sidebar.classList.remove('open'); overlay.classList.remove('show'); }
  overlay.onclick = closeSidebar;

  // ── Logout ──
  ['btnEmpSidebarLogout','btnEmpLogout'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.onclick = async () => {
      const ok = await Confirm.show({ title: 'Sign Out', text: 'Are you sure?', confirmText: 'Sign Out', type: 'danger' });
      if (ok) Auth.logout();
    };
  });

  // ══════════════════════════════════════════════════════
  //  SECTION: EMPLOYEE DASHBOARD
  // ══════════════════════════════════════════════════════
  let empDashLoaded = false;

  async function loadEmpDashboard() {
    if (empDashLoaded) return;
    empDashLoaded = true;
    try {
      const data = await API.employeeDashboard(empId);
      if (!data) return;

      document.getElementById('empDashPresent').textContent = data.present_days  ?? data.present  ?? '—';
      document.getElementById('empDashLate').textContent    = data.late_days     ?? data.late      ?? '—';
      document.getElementById('empDashAbsent').textContent  = data.absent_days   ?? data.absent    ?? '—';
      document.getElementById('empDashLeaves').textContent  = data.leaves_taken  ?? data.leaves    ?? '—';
      document.getElementById('empDashHours').textContent   = Fmt.hours(data.avg_working_hours ?? data.working_hours);
      document.getElementById('empDashSalary').textContent  = data.net_salary ? Fmt.currency(data.net_salary) : '—';

      // Today status
      const todayEl = document.getElementById('empTodayStatus');
      if (data.today_status || data.check_in_time) {
        todayEl.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:0.4rem;">
            <div class="slip-row"><span class="label">Status</span><span>${Fmt.badge(data.today_status || 'present')}</span></div>
            <div class="slip-row"><span class="label">Check In</span><span>${Fmt.time(data.check_in_time || '')}</span></div>
            <div class="slip-row"><span class="label">Check Out</span><span>${Fmt.time(data.check_out_time || '')}</span></div>
          </div>`;
      }

      // Attendance mini chart
      const chartData = data.monthly_attendance || data.attendance_trend || [];
      if (chartData.length) {
        new Chart(document.getElementById('empMonthChart'), {
          type: 'bar',
          data: {
            labels: chartData.map(d => d.day || d.date || d.label || ''),
            datasets: [{
              label: 'Status',
              data:  chartData.map(() => 1),
              backgroundColor: chartData.map(d => {
                const s = (d.status || '').toLowerCase();
                return s === 'present' ? 'rgba(16,185,129,0.7)' :
                       s === 'late'    ? 'rgba(245,158,11,0.7)' :
                       s === 'absent'  ? 'rgba(239,68,68,0.5)' : 'rgba(100,116,139,0.3)';
              }),
              borderRadius: 4,
            }]
          },
          options: { responsive: true, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { display: false } } }
        });
      }

    } catch (err) {
      console.error('Employee dashboard error:', err);
    }
  }

  // ══════════════════════════════════════════════════════
  //  SECTION: CHECK IN / OUT
  // ══════════════════════════════════════════════════════
  let videoStream  = null;
  let capturedBlob = null;
  let gpsCoords    = { lat: null, lng: null };
  let checkInDone  = false;

  function initCheckIn() {
    getGPS();
  }

  // GPS
  function getGPS() {
    const gpsText = document.getElementById('gpsText');
    if (!navigator.geolocation) {
      gpsText.textContent = 'GPS not supported by your browser.';
      return;
    }
    gpsText.textContent = 'Detecting location...';
    navigator.geolocation.getCurrentPosition(
      pos => {
        gpsCoords.lat = pos.coords.latitude;
        gpsCoords.lng = pos.coords.longitude;
        gpsText.textContent = `Lat: ${gpsCoords.lat.toFixed(5)}, Lng: ${gpsCoords.lng.toFixed(5)}`;
        document.getElementById('gpsInfo').style.borderColor = 'var(--emerald)';
      },
      err => {
        gpsText.textContent = 'Location access denied. Please allow location.';
        document.getElementById('gpsInfo').style.borderColor = 'var(--rose)';
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  // Start Camera
  document.getElementById('btnStartCam').addEventListener('click', async () => {
    try {
      videoStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 } });
      const video = document.getElementById('empVideo');
      video.srcObject = videoStream;
      video.style.display = 'block';
      document.getElementById('camOverlay').style.display = 'none';
      document.getElementById('btnCapture').disabled = false;
    } catch {
      Toast.error('Camera access denied. Please allow camera permission.');
    }
  });

  // Capture Photo
  document.getElementById('btnCapture').addEventListener('click', () => {
    const video  = document.getElementById('empVideo');
    const canvas = document.getElementById('empCanvas');
    canvas.width  = video.videoWidth  || 640;
    canvas.height = video.videoHeight || 480;
    canvas.getContext('2d').drawImage(video, 0, 0);

    canvas.toBlob(blob => {
      capturedBlob = blob;
      const url = URL.createObjectURL(blob);
      document.getElementById('capturedImg').src = url;
      document.getElementById('capturedPreview').style.display = 'block';
      document.getElementById('btnCapture').style.display = 'none';
      document.getElementById('btnRetake').style.display = 'inline-flex';
      // Pause video after capture
      video.pause();
    }, 'image/jpeg', 0.9);
  });

  // Retake
  document.getElementById('btnRetake').addEventListener('click', () => {
    capturedBlob = null;
    document.getElementById('capturedPreview').style.display = 'none';
    document.getElementById('btnCapture').style.display = 'inline-flex';
    document.getElementById('btnRetake').style.display = 'none';
    document.getElementById('empVideo').play();
  });

  // Check In
  document.getElementById('btnCheckIn').addEventListener('click', async () => {
    if (!capturedBlob) { Toast.warning('Please capture a photo first.'); return; }
    if (!gpsCoords.lat) { Toast.warning('GPS location not detected yet. Please wait or allow location.'); return; }

    const btn = document.getElementById('btnCheckIn');
    setButtonLoading(btn, true);
    try {
      const form = new FormData();
      form.append('employee_id', empId);
      form.append('latitude',    gpsCoords.lat);
      form.append('longitude',   gpsCoords.lng);
      form.append('image',       capturedBlob, 'checkin.jpg');

      await API.checkIn(form);
      Toast.success('Check-in successful! Have a great day!');
      checkInDone = true;
      updateCheckinStatus(true);
    } catch (err) {
      Toast.error('Check-in failed: ' + err.message);
    } finally {
      setButtonLoading(btn, false, '<i class="fa-solid fa-arrow-right-to-bracket"></i> Check In');
    }
  });

  // Check Out
  document.getElementById('btnCheckOut').addEventListener('click', async () => {
    const ok = await Confirm.show({ title: 'Check Out?', text: 'Confirm check-out for today.', confirmText: 'Check Out' });
    if (!ok) return;
    const btn = document.getElementById('btnCheckOut');
    setButtonLoading(btn, true);
    try {
      const form = new FormData();
      form.append('employee_id', empId);
      await API.checkOut(form);
      Toast.success('Checked out successfully! Goodbye!');
      updateCheckinStatus(false, true);
    } catch (err) {
      Toast.error('Check-out failed: ' + err.message);
    } finally {
      setButtonLoading(btn, false, '<i class="fa-solid fa-arrow-right-from-bracket"></i> Check Out');
    }
  });

  function updateCheckinStatus(checkedIn, checkedOut = false) {
    const dot  = document.getElementById('checkinDot');
    const text = document.getElementById('checkinStatusText');
    const time = document.getElementById('checkinTimeText');
    const now  = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

    if (checkedOut) {
      dot.className  = 'checkin-status-dot checked-out';
      text.textContent = 'Checked Out';
      time.textContent = `Check-out: ${now}`;
    } else if (checkedIn) {
      dot.className  = 'checkin-status-dot checked-in';
      text.textContent = 'Checked In — Working';
      time.textContent = `Check-in: ${now}`;
    }
  }

  // ══════════════════════════════════════════════════════
  //  SECTION: ATTENDANCE HISTORY
  // ══════════════════════════════════════════════════════
  let empAttHistory = [];
  let empAttPaginator = null;

  async function loadAttHistory() {
    try {
      empAttHistory = await API.employeeAttendance(empId) || [];
      renderEmpAttTable(empAttHistory);
    } catch (err) {
      Toast.error('Failed to load attendance history: ' + err.message);
    }
  }

  function renderEmpAttTable(data) {
    const container = document.getElementById('empAttTable').closest('.table-panel');
    empAttPaginator = new Paginator({
      data, container, pageSize: 12,
      renderFn(page) {
        const tbody = document.getElementById('empAttBody');
        if (!page.length) {
          tbody.innerHTML = '<tr><td colspan="5" class="text-center" style="padding:3rem;color:var(--text-muted);">No attendance records found.</td></tr>';
          return;
        }
        tbody.innerHTML = page.map(r => `
          <tr>
            <td>${Fmt.date(r.date)}</td>
            <td>${Fmt.time(r.check_in_time || r.check_in || '')}</td>
            <td>${Fmt.time(r.check_out_time || r.check_out || '')}</td>
            <td>${Fmt.badge(r.status || 'present')}</td>
            <td>${Fmt.hours(r.working_hours)}</td>
          </tr>`).join('');
      }
    });
    empAttPaginator.render();
  }

  // ══════════════════════════════════════════════════════
  //  SECTION: ATTENDANCE CALENDAR
  // ══════════════════════════════════════════════════════
  let calDate = new Date();
  let calData = {};

  async function loadAttCalendar() {
    await fetchCalData();
    renderEmpCalendar();
  }

  async function fetchCalData() {
    try {
      const data = await API.getCalendar(empId, calDate.getFullYear(), calDate.getMonth() + 1);
      calData = {};
      const list = Array.isArray(data) ? data : (data.days || data.calendar || []);
      list.forEach(d => {
        const key = (d.date || '').split('T')[0];
        calData[key] = d.status || 'unknown';
      });
    } catch (err) {
      console.error('Calendar error:', err);
    }
  }

  function renderEmpCalendar() {
    const y = calDate.getFullYear();
    const m = calDate.getMonth();
    document.getElementById('empCalLabel').textContent = `${MONTHS[m]} ${y}`;

    const firstDay  = new Date(y, m, 1).getDay();
    const daysInMon = new Date(y, m+1, 0).getDate();
    const todayStr  = new Date().toISOString().split('T')[0];

    const grid = document.getElementById('empCalGrid');
    grid.innerHTML = '';

    for (let i = 0; i < firstDay; i++) {
      grid.appendChild(Object.assign(document.createElement('div'), { className: 'cal-day empty' }));
    }

    for (let d = 1; d <= daysInMon; d++) {
      const ds  = `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const dow = new Date(y, m, d).getDay();
      const status = calData[ds] || '';
      const el = document.createElement('div');
      el.className = `cal-day ${status} ${ds === todayStr ? 'today' : ''} ${(dow === 0 || dow === 6) && !status ? 'weekend' : ''}`;
      el.textContent = d;
      el.title = status ? status.replace('_', ' ') : '';
      grid.appendChild(el);
    }
  }

  document.getElementById('empCalPrev').onclick = async () => { calDate.setMonth(calDate.getMonth()-1); await fetchCalData(); renderEmpCalendar(); };
  document.getElementById('empCalNext').onclick = async () => { calDate.setMonth(calDate.getMonth()+1); await fetchCalData(); renderEmpCalendar(); };

  // ══════════════════════════════════════════════════════
  //  SECTION: ATTENDANCE REGULARIZATION
  // ══════════════════════════════════════════════════════
  document.getElementById('attReqForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btnSubmitAttReq');
    setButtonLoading(btn, true);
    try {
      await API.applyAttendanceReq({
        employee_id: empId,
        date:        document.getElementById('reqDate').value,
        reason:      document.getElementById('reqReason').value,
      });
      Toast.success('Regularization request submitted!');
      document.getElementById('attReqForm').reset();
    } catch (err) {
      Toast.error(err.message);
    } finally {
      setButtonLoading(btn, false, '<i class="fa-solid fa-paper-plane"></i> Submit Request');
    }
  });

  // ══════════════════════════════════════════════════════
  //  SECTION: APPLY LEAVE
  // ══════════════════════════════════════════════════════
  function calcDuration() {
    const s = document.getElementById('leaveStart').value;
    const e = document.getElementById('leaveEnd').value;
    if (s && e) {
      const days = Math.round((new Date(e) - new Date(s)) / 86400000) + 1;
      document.getElementById('leaveDuration').textContent = days > 0 ? `${days} day${days > 1 ? 's' : ''}` : '0 days';
    }
  }
  document.getElementById('leaveStart').addEventListener('change', calcDuration);
  document.getElementById('leaveEnd').addEventListener('change', calcDuration);

  document.getElementById('applyLeaveForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btnApplyLeave');
    setButtonLoading(btn, true);
    try {
      const start = document.getElementById('leaveStart').value;
      const end   = document.getElementById('leaveEnd').value;
      if (new Date(end) < new Date(start)) {
        Toast.warning('End date cannot be before start date.'); return;
      }
      await API.applyLeave({
        employee_id: empId,
        leave_type:  document.getElementById('leaveType').value,
        start_date:  start,
        end_date:    end,
        reason:      document.getElementById('leaveReason').value,
      });
      Toast.success('Leave application submitted!');
      document.getElementById('applyLeaveForm').reset();
      document.getElementById('leaveDuration').textContent = '0 days';
    } catch (err) {
      Toast.error('Leave application failed: ' + err.message);
    } finally {
      setButtonLoading(btn, false, '<i class="fa-solid fa-paper-plane"></i> Submit Leave Application');
    }
  });

  // ══════════════════════════════════════════════════════
  //  SECTION: LEAVE HISTORY
  // ══════════════════════════════════════════════════════
  let empLeavePaginator = null;

  async function loadLeaveHistory() {
    try {
      const data = await API.employeeLeaves(empId) || [];
      const container = document.getElementById('empLeaveTable').closest('.table-panel');
      empLeavePaginator = new Paginator({
        data, container, pageSize: 10,
        renderFn(page) {
          const tbody = document.getElementById('empLeaveBody');
          if (!page.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center" style="padding:3rem;color:var(--text-muted);">No leave records found.</td></tr>';
            return;
          }
          tbody.innerHTML = page.map(l => `
            <tr>
              <td><span class="badge badge-info">${l.leave_type}</span></td>
              <td>${Fmt.date(l.start_date)}</td>
              <td>${Fmt.date(l.end_date)}</td>
              <td><strong>${l.total_days}</strong></td>
              <td>${Fmt.truncate(l.reason || '—', 40)}</td>
              <td>${Fmt.badge(l.status)}</td>
            </tr>`).join('');
        }
      });
      empLeavePaginator.render();
    } catch (err) {
      Toast.error('Failed to load leave history: ' + err.message);
    }
  }

  // ══════════════════════════════════════════════════════
  //  SECTION: LEAVE BALANCE
  // ══════════════════════════════════════════════════════
  async function loadLeaveBalance() {
    try {
      const data = await API.leaveBalance(empId);
      const grid = document.getElementById('leaveBalanceGrid');
      if (!data) {
        grid.innerHTML = '<div class="empty-state"><i class="fa-solid fa-scale-balanced"></i><p>No leave balance data.</p></div>';
        return;
      }
      const items = Array.isArray(data) ? data : Object.entries(data).map(([k, v]) => ({ leave_type: k, balance: v }));
      grid.innerHTML = items.map(b => `
        <div class="leave-balance-card anim-entrance">
          <div class="lb-num">${b.balance ?? b.remaining ?? b.total ?? '—'}</div>
          <div class="lb-type">${b.leave_type || b.type || '—'}</div>
        </div>`).join('') || '<div class="empty-state"><i class="fa-solid fa-scale-balanced"></i><p>No balance data available.</p></div>';
    } catch (err) {
      Toast.error('Failed to load leave balance: ' + err.message);
    }
  }

  // ══════════════════════════════════════════════════════
  //  SECTION: PAYROLL
  // ══════════════════════════════════════════════════════
  async function loadPayroll() {
    try {
      const records = await API.getPayroll(empId) || [];
      const tbody = document.getElementById('empPayrollBody');
      if (!records.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center" style="padding:3rem;color:var(--text-muted);">No payroll records found.</td></tr>';
        return;
      }
      tbody.innerHTML = records.map(r => `
        <tr>
          <td><strong>${MONTHS[(r.month||1)-1]} ${r.year}</strong></td>
          <td>${Fmt.currency(r.basic_salary)}</td>
          <td>${r.present_days}</td>
          <td style="color:var(--rose);">-${Fmt.currency(r.deductions)}</td>
          <td style="color:var(--emerald);">+${Fmt.currency(r.bonus)}</td>
          <td><strong style="color:var(--emerald);">${Fmt.currency(r.net_salary)}</strong></td>
          <td>
            <a href="${API.salarySlipUrl(empId, r.month, r.year)}" target="_blank" class="btn btn-outline btn-sm">
              <i class="fa-solid fa-file-pdf" style="color:var(--rose);"></i> PDF
            </a>
          </td>
        </tr>`).join('');
    } catch (err) {
      Toast.error('Failed to load payroll: ' + err.message);
    }
  }

  // ══════════════════════════════════════════════════════
  //  SECTION: NOTIFICATIONS
  // ══════════════════════════════════════════════════════
  async function loadNotifications() {
    try {
      const notifs = await API.getNotifications(empId) || [];
      const container = document.getElementById('empNotifList');
      const unread = notifs.filter(n => !n.is_read).length;

      // Update badge
      const badge = document.getElementById('empNavNotifBadge');
      const dot   = document.getElementById('empNotifDot');
      if (unread > 0) {
        badge.textContent = unread; badge.style.display = 'inline-block';
        dot.style.display = 'block';
      } else {
        badge.style.display = 'none'; dot.style.display = 'none';
      }

      if (!notifs.length) {
        container.innerHTML = '<div class="empty-state"><i class="fa-solid fa-bell-slash"></i><p>You have no notifications.</p></div>';
        return;
      }
      container.innerHTML = notifs.map(n => `
        <div class="notif-item ${!n.is_read ? 'unread' : ''}" onclick="markEmpNotifRead(${n.id}, this)">
          <div class="notif-icon"><i class="fa-solid fa-bell"></i></div>
          <div class="notif-body">
            <strong>${n.title || 'Notification'}</strong>
            <p>${n.message || n.body || '—'}</p>
          </div>
          <span class="notif-time">${Fmt.date(n.created_at)}</span>
        </div>`).join('');
    } catch (err) {
      Toast.error('Failed to load notifications: ' + err.message);
    }
  }

  window.markEmpNotifRead = async function (id, el) {
    try {
      await API.markNotifRead(id);
      el.classList.remove('unread');
    } catch {}
  };

  // ══════════════════════════════════════════════════════
  //  SECTION: PROFILE
  // ══════════════════════════════════════════════════════
  async function loadProfile() {
    try {
      const emp = await API.getEmployee(empId);
      if (!emp) return;

      document.getElementById('profileEmpId').textContent      = emp.employee_id;
      document.getElementById('profileFullName').textContent   = emp.full_name;
      document.getElementById('profileDesignation').textContent = `${emp.designation}`;

      const fields = [
        { label: 'Email',             value: emp.email },
        { label: 'Phone',             value: emp.phone },
        { label: 'Gender',            value: emp.gender },
        { label: 'Date of Birth',     value: Fmt.date(emp.dob) },
        { label: 'Blood Group',       value: emp.blood_group },
        { label: 'Joining Date',      value: Fmt.date(emp.joining_date) },
        { label: 'Base Salary',       value: Fmt.currency(emp.salary) },
        { label: 'Face Registered',   value: emp.face_registered ? 'Yes ✓' : 'No ✗' },
        { label: 'Emergency Contact', value: emp.emergency_contact },
        { label: 'Address',           value: emp.address },
      ];

      document.getElementById('profileFieldsGrid').innerHTML = fields.map(f => `
        <div class="profile-field-card">
          <label>${f.label}</label>
          <span>${f.value || '—'}</span>
        </div>`).join('');

    } catch (err) {
      console.error('Profile load error:', err);
    }
  }

  // ── Change Password ──
  document.getElementById('empChangePassForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btnEmpChangePass');
    setButtonLoading(btn, true);
    try {
      const newPass = document.getElementById('empNewPass').value;
      if (newPass.length < 6) { Toast.warning('Password must be at least 6 characters.'); return; }
      await API.changePassword({
        employee_id:  empId,
        old_password: document.getElementById('empOldPass').value,
        new_password: newPass,
      });
      Toast.success('Password updated successfully!');
      document.getElementById('empChangePassForm').reset();
    } catch (err) {
      Toast.error(err.message);
    } finally {
      setButtonLoading(btn, false, '<i class="fa-solid fa-key"></i> Update Password');
    }
  });

  // ══════════════════════════════════════════════════════
  //  INITIAL LOAD
  // ══════════════════════════════════════════════════════
  await loadEmpDashboard();

  // Pre-load notifications badge in background
  setTimeout(async () => {
    try {
      const notifs = await API.getNotifications(empId) || [];
      const unread = notifs.filter(n => !n.is_read).length;
      if (unread > 0) {
        document.getElementById('empNavNotifBadge').textContent = unread;
        document.getElementById('empNavNotifBadge').style.display = 'inline-block';
        document.getElementById('empNotifDot').style.display = 'block';
      }
    } catch {}
  }, 2000);

});
