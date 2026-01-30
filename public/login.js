let mode = 'login';

function setMode(nextMode) {
  mode = nextMode;

  const title = document.getElementById('formTitle');
  const toggle = document.getElementById('toggleMode');
  const name = document.getElementById('name');
  const roleWrap = document.getElementById('roleWrap');
  const submitBtn = document.getElementById('submitBtn');
  const pass = document.getElementById('password');

  if (mode === 'login') {
    title.textContent = 'Login';
    toggle.textContent = 'Switch to Signup';
    name.parentElement.style.display = 'none';
    roleWrap.style.display = 'none';
    submitBtn.textContent = 'Login';
    pass.autocomplete = 'current-password';
  } else {
    title.textContent = 'Signup';
    toggle.textContent = 'Switch to Login';
    name.parentElement.style.display = 'grid';
    roleWrap.style.display = 'grid';
    submitBtn.textContent = 'Create Account';
    pass.autocomplete = 'new-password';
  }
}

function redirectAfterAuth(user) {
  const params = new URLSearchParams(window.location.search);
  const next = params.get('next');
  if (next) {
    window.location.href = next;
    return;
  }

  window.location.href = user.role === 'owner' ? '/owner.html' : '/index.html';
}

async function onSubmit(e) {
  e.preventDefault();

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const name = document.getElementById('name').value.trim();
  const role = document.getElementById('role').value;

  try {
    if (mode === 'login') {
      const res = await SiraSession.api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      SiraSession.setSession(res.token, res.user);
      SiraSession.toast('Welcome back');
      redirectAfterAuth(res.user);
      return;
    }

    const res = await SiraSession.api('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role })
    });

    SiraSession.setSession(res.token, res.user);
    SiraSession.toast('Account created');
    redirectAfterAuth(res.user);
  } catch (err) {
    SiraSession.toast(err.message || 'Authentication failed');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  SiraSession.mountNav();

  document.getElementById('toggleMode').addEventListener('click', () => {
    setMode(mode === 'login' ? 'signup' : 'login');
  });

  document.getElementById('authForm').addEventListener('submit', onSubmit);

  setMode('login');
});
