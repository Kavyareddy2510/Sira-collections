const SiraSession = (() => {
  const tokenKey = 'sira_token';
  const userKey = 'sira_user';

  function setSession(token, user) {
    localStorage.setItem(tokenKey, token);
    localStorage.setItem(userKey, JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem(userKey);
  }

  function getToken() {
    return localStorage.getItem(tokenKey);
  }

  function getUser() {
    const raw = localStorage.getItem(userKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function authHeaders() {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async function api(path, options) {
    const res = await fetch(path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options && options.headers ? options.headers : {}),
        ...authHeaders()
      }
    });

    const isJson = (res.headers.get('content-type') || '').includes('application/json');
    const body = isJson ? await res.json().catch(() => null) : await res.text().catch(() => '');

    if (!res.ok) {
      const message = body && body.message ? body.message : `Request failed (${res.status})`;
      const err = new Error(message);
      err.status = res.status;
      err.body = body;
      throw err;
    }

    return body;
  }

  function toast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    window.clearTimeout(window.__toastTimer);
    window.__toastTimer = window.setTimeout(() => el.classList.remove('show'), 2200);
  }

  function redirectToLogin(nextPath) {
    const next = nextPath ? `?next=${encodeURIComponent(nextPath)}` : '';
    window.location.href = `/login.html${next}`;
  }

  function requireAuth() {
    const token = getToken();
    if (!token) {
      redirectToLogin(window.location.pathname + window.location.search);
      return false;
    }
    return true;
  }

  function requireRole(role) {
    if (!requireAuth()) return false;
    const user = getUser();
    if (!user || user.role !== role) {
      window.location.href = user && user.role === 'owner' ? '/owner.html' : '/index.html';
      return false;
    }
    return true;
  }

  function logout() {
    clearSession();
    window.location.href = '/login.html';
  }

  function mountNav() {
    const navUser = document.getElementById('navUser');
    const btnLogout = document.getElementById('btnLogout');
    const btnGoOwner = document.getElementById('btnGoOwner');
    const btnProfile = document.getElementById('btnProfile');
    const btnCart = document.getElementById('btnCart');

    const user = getUser();

    if (navUser) {
      navUser.textContent = user ? `${user.name} • ${user.role.toUpperCase()}` : 'Guest';
    }

    if (btnLogout) {
      btnLogout.style.display = user ? 'inline-flex' : 'none';
      btnLogout.addEventListener('click', logout);
    }

    if (btnGoOwner) {
      btnGoOwner.style.display = user && user.role === 'owner' ? 'inline-flex' : 'none';
      btnGoOwner.addEventListener('click', () => {
        window.location.href = '/owner.html';
      });
    }

    if (btnProfile) {
      btnProfile.addEventListener('click', () => {
        const u = getUser();
        if (!u) {
          const path = window.location.pathname || '';
          if (path.endsWith('/login.html') || path.endsWith('/login')) {
            toast('Please login to continue');
            return;
          }
          redirectToLogin(window.location.pathname + window.location.search);
          return;
        }
        toast(`${u.name} • ${u.role.toUpperCase()}`);
      });
    }

    if (btnCart) {
      btnCart.addEventListener('click', () => {
        const u = getUser();
        if (!u) {
          const path = window.location.pathname || '';
          if (path.endsWith('/login.html') || path.endsWith('/login')) {
            toast('Please login to continue');
            return;
          }
          redirectToLogin(window.location.pathname + window.location.search);
          return;
        }
        toast('Cart is coming soon');
      });
    }
  }

  return {
    setSession,
    clearSession,
    getToken,
    getUser,
    api,
    toast,
    redirectToLogin,
    requireAuth,
    requireRole,
    logout,
    mountNav
  };
})();
