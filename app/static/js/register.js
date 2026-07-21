/* ================================================================
   register.js — Admin Registration Logic
   ================================================================ */

document.addEventListener('DOMContentLoaded', () => {

  Auth.redirectIfLoggedIn();

  const form    = document.getElementById('registerForm');
  const nameIn  = document.getElementById('regName');
  const emailIn = document.getElementById('regEmail');
  const passIn  = document.getElementById('regPassword');
  const btn     = document.getElementById('btnRegister');
  const msgEl   = document.getElementById('regMessage');
  const eyeBtn  = document.getElementById('eyeToggle');

  eyeBtn.addEventListener('click', () => {
    const isPass = passIn.type === 'password';
    passIn.type = isPass ? 'text' : 'password';
    eyeBtn.className = `fa-solid ${isPass ? 'fa-eye-slash' : 'fa-eye'} eye-toggle`;
  });

  function showMsg(msg, type = 'error') {
    msgEl.textContent = msg;
    msgEl.className   = `auth-message show ${type}`;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const full_name = nameIn.value.trim();
    const email     = emailIn.value.trim();
    const password  = passIn.value.trim();

    if (!full_name || !email || !password) {
      showMsg('All fields are required.'); return;
    }
    if (password.length < 6) {
      showMsg('Password must be at least 6 characters.'); return;
    }

    setButtonLoading(btn, true);

    try {
      await API.adminRegister({ full_name, email, password });
      showMsg('Admin account created successfully! Redirecting to login...', 'success');
      Toast.success('Admin registered! Please log in.');
      setTimeout(() => { window.location.href = '/login.html'; }, 1800);
    } catch (err) {
      showMsg(err.message || 'Registration failed.');
    } finally {
      setButtonLoading(btn, false, '<i class="fa-solid fa-user-plus"></i> Create Admin Account');
    }
  });

});
