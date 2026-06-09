/* ============================================================
   AUTH.JS — ImmoFrance Premium
   JWT Authentication, Session Management, Protected Routes
   ============================================================ */

'use strict';

const Auth = (() => {

  const TOKEN_KEY   = 'immo_token';
  const USER_KEY    = 'immo_user';
  const REFRESH_KEY = 'immo_refresh';

  /* ── TOKEN MANAGEMENT ───────────────────────────────────── */

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function setToken(token, refreshToken) {
    localStorage.setItem(TOKEN_KEY, token);
    if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
  }

  function removeToken() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
  }

  function isTokenExpired(token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 < Date.now();
    } catch {
      return true;
    }
  }

  /* ── USER SESSION ───────────────────────────────────────── */

  function getCurrentUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setCurrentUser(user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function isLoggedIn() {
    const token = getToken();
    return token && !isTokenExpired(token);
  }

  function isAdmin() {
    const user = getCurrentUser();
    return user?.role === 'admin';
  }

  function isLocataire() {
    const user = getCurrentUser();
    return user?.role === 'locataire';
  }

  /* ── REGISTER ───────────────────────────────────────────── */

  async function register(data) {
    try {
      const res = await fetch(`${window.API_URL || 'http://localhost:5000/api'}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || 'Erreur lors de l\'inscription');
      }

      setToken(result.token, result.refreshToken);
      setCurrentUser(result.user);

      return { success: true, user: result.user };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  /* ── LOGIN ──────────────────────────────────────────────── */

  async function login(email, password) {
    try {
      const res = await fetch(`${window.API_URL || 'http://localhost:5000/api'}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || 'Email ou mot de passe incorrect');
      }

      setToken(result.token, result.refreshToken);
      setCurrentUser(result.user);

      return { success: true, user: result.user };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  /* ── LOGOUT ─────────────────────────────────────────────── */

  async function logout() {
    try {
      const token = getToken();
      if (token) {
        await fetch(`${window.API_URL || 'http://localhost:5000/api'}/auth/logout`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }
    } catch {
      // Silent fail — logout anyway
    } finally {
      removeToken();
      window.location.href = '/connexion.html';
    }
  }

  /* ── REFRESH TOKEN ──────────────────────────────────────── */

  async function refreshAccessToken() {
    const refreshToken = localStorage.getItem(REFRESH_KEY);
    if (!refreshToken) return null;

    try {
      const res = await fetch(`${window.API_URL || 'http://localhost:5000/api'}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });

      if (!res.ok) throw new Error('Refresh failed');

      const data = await res.json();
      setToken(data.token, data.refreshToken || refreshToken);
      return data.token;
    } catch {
      removeToken();
      return null;
    }
  }

  /* ── GET VALID TOKEN ────────────────────────────────────── */

  async function getValidToken() {
    let token = getToken();
    if (!token) return null;

    if (isTokenExpired(token)) {
      token = await refreshAccessToken();
    }

    return token;
  }

  /* ── AUTH HEADERS ───────────────────────────────────────── */

  async function getAuthHeaders() {
    const token = await getValidToken();
    if (!token) return {};
    return { 'Authorization': `Bearer ${token}` };
  }

  /* ── ROUTE PROTECTION ───────────────────────────────────── */

  function requireAuth(redirectTo = '/connexion.html') {
    if (!isLoggedIn()) {
      const current = encodeURIComponent(window.location.href);
      window.location.href = `${redirectTo}?redirect=${current}`;
      return false;
    }
    return true;
  }

  function requireAdmin() {
    if (!isLoggedIn()) {
      window.location.href = '/connexion.html';
      return false;
    }
    if (!isAdmin()) {
      window.location.href = '/locataire/dashboard.html';
      return false;
    }
    return true;
  }

  function requireLocataire() {
    if (!isLoggedIn()) {
      const current = encodeURIComponent(window.location.href);
      window.location.href = `/connexion.html?redirect=${current}`;
      return false;
    }
    return true;
  }

  /* ── UPDATE PROFILE ─────────────────────────────────────── */

  async function updateProfile(data) {
    const token = await getValidToken();
    if (!token) return { success: false, message: 'Non connecté' };

    try {
      const res = await fetch(`${window.API_URL || 'http://localhost:5000/api'}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.message || 'Erreur lors de la mise à jour');

      setCurrentUser({ ...getCurrentUser(), ...result.user });
      return { success: true, user: result.user };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  /* ── CHANGE PASSWORD ────────────────────────────────────── */

  async function changePassword(currentPassword, newPassword) {
    const token = await getValidToken();
    if (!token) return { success: false, message: 'Non connecté' };

    try {
      const res = await fetch(`${window.API_URL || 'http://localhost:5000/api'}/auth/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.message || 'Erreur lors du changement de mot de passe');
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  /* ── FORGOT PASSWORD ────────────────────────────────────── */

  async function forgotPassword(email) {
    try {
      const res = await fetch(`${window.API_URL || 'http://localhost:5000/api'}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Erreur');
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  /* ── RESET PASSWORD ─────────────────────────────────────── */

  async function resetPassword(token, newPassword) {
    try {
      const res = await fetch(`${window.API_URL || 'http://localhost:5000/api'}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword })
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Erreur');
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }

  /* ── LOGIN FORM HANDLER ─────────────────────────────────── */

  function initLoginForm() {
    const form = document.getElementById('login-form');
    if (!form) return;

    // Redirect if already logged in
    if (isLoggedIn()) {
      const user = getCurrentUser();
      window.location.href = user?.role === 'admin'
        ? '/admin/dashboard.html'
        : '/locataire/dashboard.html';
      return;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email    = form.querySelector('#email');
      const password = form.querySelector('#password');
      const btn      = form.querySelector('[type="submit"]');
      const errEl    = form.querySelector('.form-error-global');

      // Validate
      let valid = true;
      if (!Validate.email(email.value)) {
        valid = Validate.field(email, { required: true, email: true });
      }
      if (!password.value) {
        Validate.field(password, { required: true });
        valid = false;
      }

      if (!valid) return;

      // Submit
      btn.classList.add('btn--loading');
      btn.disabled = true;

      const result = await login(email.value.trim(), password.value);

      btn.classList.remove('btn--loading');
      btn.disabled = false;

      if (result.success) {
        Toast.success('Connexion réussie !');

        const redirect = getQueryParam('redirect');
        setTimeout(() => {
          if (redirect) {
            window.location.href = decodeURIComponent(redirect);
          } else {
            window.location.href = result.user.role === 'admin'
              ? '/admin/dashboard.html'
              : '/locataire/dashboard.html';
          }
        }, 500);
      } else {
        if (errEl) {
          errEl.textContent = result.message;
          errEl.style.display = 'flex';
        } else {
          Toast.error(result.message);
        }
      }
    });

    // Toggle password visibility
    const toggleBtn = form.querySelector('[data-toggle-password]');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const input = form.querySelector('#password');
        const isText = input.type === 'text';
        input.type = isText ? 'password' : 'text';
        toggleBtn.textContent = isText ? '👁️' : '🙈';
      });
    }
  }

  /* ── REGISTER FORM HANDLER ──────────────────────────────── */

  function initRegisterForm() {
    const form = document.getElementById('register-form');
    if (!form) return;

    if (isLoggedIn()) {
      window.location.href = '/locataire/dashboard.html';
      return;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const btn   = form.querySelector('[type="submit"]');
      const errEl = form.querySelector('.form-error-global');

      const data = {
        prenom:       form.querySelector('#prenom')?.value.trim(),
        nom:          form.querySelector('#nom')?.value.trim(),
        email:        form.querySelector('#email')?.value.trim(),
        password:     form.querySelector('#password')?.value,
        telephone:    form.querySelector('#telephone')?.value.trim(),
        dateNaissance:form.querySelector('#dateNaissance')?.value,
      };

      // Validation
      const valid = Validate.form(form, {
        '#prenom':    { required: true, minLength: 2 },
        '#nom':       { required: true, minLength: 2 },
        '#email':     { required: true, email: true },
        '#password':  { required: true, minLength: 8 },
        '#telephone': { required: true, phone: true }
      });

      // Confirm password
      const confirmEl = form.querySelector('#confirmPassword');
      if (confirmEl && confirmEl.value !== data.password) {
        Validate.field(confirmEl, {});
        const confErr = confirmEl.parentElement.querySelector('.form-error');
        if (confErr) { confErr.textContent = 'Les mots de passe ne correspondent pas.'; confErr.style.display = 'flex'; }
        return;
      }

      // CGU
      const cgu = form.querySelector('#cgu');
      if (cgu && !cgu.checked) {
        Toast.warning('Vous devez accepter les conditions générales.');
        return;
      }

      if (!valid) return;

      btn.classList.add('btn--loading');
      btn.disabled = true;

      const result = await register(data);

      btn.classList.remove('btn--loading');
      btn.disabled = false;

      if (result.success) {
        Toast.success('Compte créé avec succès !');
        setTimeout(() => {
          window.location.href = '/locataire/dashboard.html';
        }, 800);
      } else {
        if (errEl) {
          errEl.textContent = result.message;
          errEl.style.display = 'flex';
        } else {
          Toast.error(result.message);
        }
      }
    });
  }

  /* ── AUTO-INIT ──────────────────────────────────────────── */

  document.addEventListener('DOMContentLoaded', () => {
    initLoginForm();
    initRegisterForm();
  });

  /* ── PUBLIC API ─────────────────────────────────────────── */

  return {
    getToken,
    setToken,
    removeToken,
    getCurrentUser,
    setCurrentUser,
    isLoggedIn,
    isAdmin,
    isLocataire,
    register,
    login,
    logout,
    getValidToken,
    getAuthHeaders,
    requireAuth,
    requireAdmin,
    requireLocataire,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword,
    refreshAccessToken
  };

})();

window.Auth = Auth;
