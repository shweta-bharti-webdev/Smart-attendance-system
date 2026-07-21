/* ================================================================
   login.js — Login & Role Auth Logic
   ================================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // Redirect if already logged in
  Auth.redirectIfLoggedIn();

  /* ── Elements ── */
  const form     = document.getElementById('loginForm');
  const emailIn  = document.getElementById('loginEmail');
  const passIn   = document.getElementById('loginPassword');
  const btnLogin = document.getElementById('btnLogin');
  const msgEl    = document.getElementById('loginMessage');
  const eyeBtn   = document.getElementById('eyeToggle');

  /* ── Password visibility toggle ── */
  eyeBtn.addEventListener('click', () => {
    const isPass = passIn.type === 'password';
    passIn.type = isPass ? 'text' : 'password';
    eyeBtn.className = `fa-solid ${isPass ? 'fa-eye-slash' : 'fa-eye'} eye-toggle`;
  });

  /* ── Show message helper ── */
  function showMsg(msg, type = 'error') {
    msgEl.textContent = msg;
    msgEl.className = `auth-message show ${type}`;
  }
  function hideMsg() {
    msgEl.className = 'auth-message';
  }

  /* ── Form Submit ── */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideMsg();

    const email    = emailIn.value.trim();
    const password = passIn.value.trim();
    const role     = document.querySelector('input[name="role"]:checked').value;

    if (!email || !password) {
      showMsg('Please fill in all fields.');
      return;
    }

    setButtonLoading(btnLogin, true);

    try {
      let data;

      if (role === 'admin') {
        data = await API.adminLogin({ email, password });
      } else {
        data = await API.employeeLogin({ email, password });
      }

      if (!data || !data.access_token) {
        showMsg('Login failed. Invalid response from server.');
        return;
      }

      // Save session
      if (role === 'admin') {
        Auth.saveSession(data.access_token, 'admin', null, 'Administrator', email);
        Toast.success('Login successful! Redirecting...');
        setTimeout(() => { window.location.href = '/admin_dashboard.html'; }, 800);
      } else {
        // Employee login returns employee_id in response
        const empId = data.employee_id || email;
        const name  = data.full_name   || data.name || 'Employee';
        Auth.saveSession(data.access_token, 'employee', empId, name, email);
        Toast.success('Login successful! Redirecting...');
        setTimeout(() => { window.location.href = '/employee_dashboard.html'; }, 800);
      }

    } catch (err) {
      showMsg(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setButtonLoading(btnLogin, false, '<i class="fa-solid fa-right-to-bracket"></i> Sign In');
    }
  });

  /* ── Enter key support ── */
  [emailIn, passIn].forEach(el => {
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') form.dispatchEvent(new Event('submit'));
    });
  });

});