/* ================================================================
   Auth Module — auth.js
   JWT storage, login/logout, role-based route guards
   ================================================================ */

const Auth = {
  /* ── Storage Keys ── */
  TOKEN_KEY:  'hrms_token',
  ROLE_KEY:   'hrms_role',
  EMP_ID_KEY: 'hrms_emp_id',
  NAME_KEY:   'hrms_name',
  EMAIL_KEY:  'hrms_email',

  /* ── Save session after login ── */
  saveSession(token, role, empId = null, name = '', email = '') {
    localStorage.setItem(this.TOKEN_KEY,  token);
    localStorage.setItem(this.ROLE_KEY,   role);
    localStorage.setItem(this.NAME_KEY,   name);
    localStorage.setItem(this.EMAIL_KEY,  email);
    if (empId) localStorage.setItem(this.EMP_ID_KEY, empId);
  },

  /* ── Getters ── */
  getToken()  { return localStorage.getItem(this.TOKEN_KEY); },
  getRole()   { return localStorage.getItem(this.ROLE_KEY); },
  getEmpId()  { return localStorage.getItem(this.EMP_ID_KEY); },
  getName()   { return localStorage.getItem(this.NAME_KEY) || 'User'; },
  getEmail()  { return localStorage.getItem(this.EMAIL_KEY) || ''; },
  isLoggedIn(){ return !!this.getToken(); },

  /* ── Logout ── */
  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.ROLE_KEY);
    localStorage.removeItem(this.EMP_ID_KEY);
    localStorage.removeItem(this.NAME_KEY);
    localStorage.removeItem(this.EMAIL_KEY);
    window.location.href = '/login.html';
  },

  /* ── Route Guard: must be logged in ── */
  requireAuth() {
    if (!this.isLoggedIn()) {
      window.location.href = '/login.html';
      return false;
    }
    return true;
  },

  /* ── Route Guard: must be Admin ── */
  requireAdmin() {
    if (!this.requireAuth()) return false;
    if (this.getRole() !== 'admin') {
      window.location.href = '/employee_dashboard.html';
      return false;
    }
    return true;
  },

  /* ── Route Guard: must be Employee ── */
  requireEmployee() {
    if (!this.requireAuth()) return false;
    if (this.getRole() !== 'employee') {
      window.location.href = '/admin_dashboard.html';
      return false;
    }
    return true;
  },

  /* ── Redirect if already logged in (for login page) ── */
  redirectIfLoggedIn() {
    if (!this.isLoggedIn()) return;
    if (this.getRole() === 'admin') {
      window.location.href = '/admin_dashboard.html';
    } else {
      window.location.href = '/employee_dashboard.html';
    }
  },
};
