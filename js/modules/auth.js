/* ==========================================================================
   Local Care - Enterprise Authentication & Identity Engine
   Secure scrypt-backed login, registration with full Indian demographic fields,
   token persistence, profile sync, and seamless navigation state management.
   ========================================================================== */

window.AuthService = (function () {
  'use strict';

  const TOKEN_KEY = 'localcare_token';
  const USER_KEY = 'localcare_user';

  // Indian States & Union Territories
  const INDIAN_STATES = [
    'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
    'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa',
    'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka',
    'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
    'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
  ];

  let currentAuthMode = 'login'; // 'login' | 'signup'

  function init() {
    renderAuthModalShell();
    bindEvents();
    syncSession();
  }

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || '';
  }

  function getUser() {
    try {
      const stored = localStorage.getItem(USER_KEY);
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return null;
  }

  function isAuthenticated() {
    return Boolean(getToken() && getUser());
  }

  function getApiUrl(endpoint) {
    if (window.location.protocol === 'file:') {
      return `http://localhost:3000${endpoint}`;
    }
    if (window.location.port && window.location.port !== '3000' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      return `http://localhost:3000${endpoint}`;
    }
    return endpoint;
  }

  function setSession(token, user, profile) {
    localStorage.setItem(TOKEN_KEY, token);
    const mergedUser = {
      id: user.id,
      email: user.email,
      role: user.role,
      phone: user.phone,
      name: (profile && profile.full_name) || user.full_name || user.email.split('@')[0],
      fullName: (profile && profile.full_name) || user.full_name || user.email.split('@')[0],
      mobile: (profile && profile.mobile) || user.phone,
      address: (profile && profile.address) || '',
      state: (profile && profile.state) || '',
      district: (profile && profile.district) || '',
      city: (profile && profile.city) || 'Bengaluru',
      locality: (profile && profile.locality) || '',
      pincode: (profile && profile.pincode) || '',
      avatarUrl: (profile && (profile.avatar_url || profile.avatarUrl)) || ''
    };
    localStorage.setItem(USER_KEY, JSON.stringify(mergedUser));
    syncSession();

    if (window.UserHistory && typeof window.UserHistory.syncWithBackend === 'function') {
      window.UserHistory.syncWithBackend();
    }
  }

  function syncSession() {
    const user = getUser();
    const isAuth = Boolean(user && getToken());

    // Update Header Navigation Links
    const authNavItems = document.querySelectorAll('.nav-auth-only');
    authNavItems.forEach(el => {
      el.style.display = isAuth ? '' : 'none';
    });

    const guestAuthEl = document.getElementById('headerGuestAuth');
    if (guestAuthEl) {
      guestAuthEl.style.display = isAuth ? 'none' : 'flex';
    }

    const userProfileBtn = document.getElementById('userProfileBtn');
    if (userProfileBtn) {
      if (isAuth && user) {
        userProfileBtn.style.display = 'inline-flex';
        const initials = (user.name || 'User').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
        userProfileBtn.innerHTML = `
          <span class="user-avatar-initials">${initials}</span>
          <span class="user-name-text">${user.name.split(' ')[0]}</span>
        `;
      } else {
        userProfileBtn.style.display = 'none';
      }
    }

    // Dynamic Greeting in Hero
    const greetingEl = document.getElementById('heroUserGreeting');
    if (greetingEl) {
      const hour = new Date().getHours();
      let timeOfDay = 'Evening';
      if (hour < 12) timeOfDay = 'Morning';
      else if (hour < 17) timeOfDay = 'Afternoon';

      if (isAuth && user) {
        greetingEl.innerHTML = `Good ${timeOfDay}, <span class="gradient-text">${user.name.split(' ')[0]}</span>`;
      } else {
        greetingEl.innerHTML = `Good ${timeOfDay}, <span class="gradient-text">Neighbor</span>`;
      }
    }

    // Update Mobile Drawer Auth Links
    const drawerLoginBtn = document.getElementById('drawerLoginBtn');
    const drawerLogoutBtn = document.getElementById('drawerLogoutBtn');
    if (drawerLoginBtn) drawerLoginBtn.style.display = isAuth ? 'none' : 'block';
    if (drawerLogoutBtn) drawerLogoutBtn.style.display = isAuth ? 'block' : 'none';

    // Update welcome buttons
    const welcomeLoginBtn = document.getElementById('welcomeLoginBtn');
    const welcomeSignupBtn = document.getElementById('welcomeSignupBtn');
    if (welcomeLoginBtn) welcomeLoginBtn.style.display = isAuth ? 'none' : 'inline-flex';
    if (welcomeSignupBtn) welcomeSignupBtn.style.display = isAuth ? 'none' : 'inline-flex';
  }

  function renderAuthModalShell() {
    if (document.getElementById('authDialog')) return;

    const dialog = document.createElement('dialog');
    dialog.id = 'authDialog';
    dialog.className = 'app-dialog auth-dialog-modal';
    dialog.innerHTML = `
      <div class="dialog-content-wrapper auth-modal-wrapper" style="max-width: 520px; width: 100%;">
        <div class="dialog-header auth-dialog-header">
          <div style="display: flex; align-items: center; gap: 0.6rem;">
            <div class="logo-badge" data-react-icon="mapPin" data-icon-size="16"></div>
            <h3 class="dialog-title" id="authDialogHeading">Account Access</h3>
          </div>
          <button class="dialog-close-btn" onclick="document.getElementById('authDialog').close()" aria-label="Close dialog">✕</button>
        </div>

        <div class="auth-mode-tabs" style="display: flex; border-bottom: 1px solid var(--border-subtle); background: var(--bg-subtle);">
          <button type="button" class="auth-tab-btn active" id="tabLoginBtn" onclick="window.AuthService.setMode('login')" style="flex: 1; padding: 0.85rem; font-weight: 700; border: none; background: transparent; cursor: pointer; border-bottom: 2px solid var(--primary); color: var(--primary);">
            Log In
          </button>
          <button type="button" class="auth-tab-btn" id="tabSignupBtn" onclick="window.AuthService.setMode('signup')" style="flex: 1; padding: 0.85rem; font-weight: 700; border: none; background: transparent; cursor: pointer; border-bottom: 2px solid transparent; color: var(--text-secondary);">
            Sign Up
          </button>
        </div>

        <div class="dialog-body auth-modal-body" style="padding: 1.5rem; max-height: 75vh; overflow-y: auto;">
          <div id="authAlertBanner" style="display: none; padding: 0.75rem 1rem; border-radius: var(--radius-md); font-size: 0.86rem; margin-bottom: 1rem;"></div>

          <!-- LOGIN FORM -->
          <form id="authLoginForm" style="display: flex; flex-direction: column; gap: 1rem;">
            <div class="form-group">
              <label class="form-label" for="loginIdentifier">Email or Mobile Number</label>
              <input type="text" id="loginIdentifier" class="form-input" placeholder="e.g. chethan@example.com or 9845198765" required autocomplete="username" />
            </div>

            <div class="form-group">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
                <label class="form-label" for="loginPassword" style="margin-bottom: 0;">Password</label>
                <button type="button" class="auth-pw-toggle" onclick="window.AuthService.togglePasswordVisibility('loginPassword', this)" style="background: none; border: none; color: var(--primary); font-size: 0.78rem; cursor: pointer;">Show</button>
              </div>
              <input type="password" id="loginPassword" class="form-input" placeholder="Enter your password" required autocomplete="current-password" />
            </div>

            <button type="submit" class="action-btn action-btn-primary" style="width: 100%; justify-content: center; padding: 0.75rem; font-size: 0.95rem; margin-top: 0.5rem;" id="loginSubmitBtn">
              Log In to LocalCare ➔
            </button>

            <div style="text-align: center; margin-top: 0.5rem; font-size: 0.85rem; color: var(--text-secondary);">
              Don't have an account? <a href="javascript:void(0)" onclick="window.AuthService.setMode('signup')" style="color: var(--primary); font-weight: 700;">Create Account</a>
            </div>
          </form>

          <!-- SIGNUP FORM -->
          <form id="authSignupForm" style="display: none; flex-direction: column; gap: 0.85rem;">
            <div class="form-group">
              <label class="form-label" for="signupFullName">Full Name *</label>
              <input type="text" id="signupFullName" class="form-input" placeholder="e.g. Chethan Kumar" required />
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
              <div class="form-group">
                <label class="form-label" for="signupEmail">Email Address *</label>
                <input type="email" id="signupEmail" class="form-input" placeholder="name@example.com" required autocomplete="email" />
              </div>
              <div class="form-group">
                <label class="form-label" for="signupMobile">Mobile Number *</label>
                <div style="display: flex; gap: 0.35rem;">
                  <span class="phone-prefix" style="padding: 0.55rem 0.5rem; background: var(--bg-subtle); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); font-size: 0.85rem; font-weight: 600;">+91</span>
                  <input type="tel" id="signupMobile" class="form-input" placeholder="98451 98765" maxlength="10" required />
                </div>
              </div>
            </div>

            <div class="form-group">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
                <label class="form-label" for="signupPassword" style="margin-bottom: 0;">Password (min 6 characters) *</label>
                <button type="button" class="auth-pw-toggle" onclick="window.AuthService.togglePasswordVisibility('signupPassword', this)" style="background: none; border: none; color: var(--primary); font-size: 0.78rem; cursor: pointer;">Show</button>
              </div>
              <input type="password" id="signupPassword" class="form-input" placeholder="Create a secure password" minlength="6" required autocomplete="new-password" />
            </div>

            <div class="form-group">
              <label class="form-label" for="signupAddress">Address (House / Flat / Street / Landmark) *</label>
              <input type="text" id="signupAddress" class="form-input" placeholder="e.g. #42, 7th Cross, Koramangala 4th Block" required />
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
              <div class="form-group">
                <label class="form-label" for="signupState">State *</label>
                <select id="signupState" class="form-input" required>
                  <option value="" disabled selected>Select State</option>
                  ${INDIAN_STATES.map(s => `<option value="${s}" ${s === 'Karnataka' ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="signupDistrict">District *</label>
                <input type="text" id="signupDistrict" class="form-input" placeholder="e.g. Bengaluru Urban" required />
              </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
              <div class="form-group">
                <label class="form-label" for="signupCity">City / Village *</label>
                <input type="text" id="signupCity" class="form-input" placeholder="e.g. Bengaluru or Valachil" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="signupPincode">PIN Code (6 digits) *</label>
                <input type="text" id="signupPincode" class="form-input" placeholder="560034" maxlength="6" pattern="[0-9]{6}" required />
              </div>
            </div>

            <button type="submit" class="action-btn action-btn-primary" style="width: 100%; justify-content: center; padding: 0.75rem; font-size: 0.95rem; margin-top: 0.5rem;" id="signupSubmitBtn">
              Create My LocalCare Account ➔
            </button>

            <div style="text-align: center; margin-top: 0.4rem; font-size: 0.85rem; color: var(--text-secondary);">
              Already have an account? <a href="javascript:void(0)" onclick="window.AuthService.setMode('login')" style="color: var(--primary); font-weight: 700;">Log In</a>
            </div>
          </form>
        </div>

        <div class="dialog-footer" style="justify-content: center; font-size: 0.78rem; color: var(--text-muted); padding: 0.75rem 1.5rem; border-top: 1px solid var(--border-subtle); background: var(--bg-subtle);">
          🔒 Passwords securely hashed with scrypt. Your data is protected by LocalCare Shield.
        </div>
      </div>
    `;

    document.body.appendChild(dialog);
    if (window.Icons && window.Icons.renderAll) {
      window.Icons.renderAll();
    }
  }

  function bindEvents() {
    const loginForm = document.getElementById('authLoginForm');
    loginForm?.addEventListener('submit', handleLogin);

    const signupForm = document.getElementById('authSignupForm');
    signupForm?.addEventListener('submit', handleSignup);
<<<<<<< Updated upstream

    const pageLoginForm = document.getElementById('pageLoginForm');
    pageLoginForm?.addEventListener('submit', handleLogin);

    const pageSignupForm = document.getElementById('pageSignupForm');
    pageSignupForm?.addEventListener('submit', handleSignup);
  }

  function setPageMode(mode) {
    currentAuthMode = mode;
    const isLogin = mode === 'login';
    const tabLogin = document.getElementById('pageTabLoginBtn');
    const tabSignup = document.getElementById('pageTabSignupBtn');
    const formLogin = document.getElementById('pageLoginForm');
    const formSignup = document.getElementById('pageSignupForm');

    clearAlert();

    if (tabLogin && tabSignup && formLogin && formSignup) {
      tabLogin.classList.toggle('active', isLogin);
      tabSignup.classList.toggle('active', !isLogin);
      formLogin.style.display = isLogin ? 'flex' : 'none';
      formSignup.style.display = !isLogin ? 'flex' : 'none';
    }
  }

=======
  }

>>>>>>> Stashed changes
  function setMode(mode) {
    currentAuthMode = mode;
    const isLogin = mode === 'login';
    const tabLogin = document.getElementById('tabLoginBtn');
    const tabSignup = document.getElementById('tabSignupBtn');
    const formLogin = document.getElementById('authLoginForm');
    const formSignup = document.getElementById('authSignupForm');
    const heading = document.getElementById('authDialogHeading');

    clearAlert();

    if (tabLogin && tabSignup && formLogin && formSignup) {
      tabLogin.style.borderBottomColor = isLogin ? 'var(--primary)' : 'transparent';
      tabLogin.style.color = isLogin ? 'var(--primary)' : 'var(--text-secondary)';
      tabSignup.style.borderBottomColor = !isLogin ? 'var(--primary)' : 'transparent';
      tabSignup.style.color = !isLogin ? 'var(--primary)' : 'var(--text-secondary)';

      formLogin.style.display = isLogin ? 'flex' : 'none';
      formSignup.style.display = !isLogin ? 'flex' : 'none';

      if (heading) {
        heading.textContent = isLogin ? 'Log In to LocalCare' : 'Create Free Account';
      }
    }
  }

  function openLogin() {
<<<<<<< Updated upstream
    if (window.LocalCare && typeof window.LocalCare.showView === 'function') {
      window.LocalCare.showView('login');
      return;
    }
=======
>>>>>>> Stashed changes
    setMode('login');
    document.getElementById('authDialog')?.showModal();
  }

  function openSignup() {
<<<<<<< Updated upstream
    if (window.LocalCare && typeof window.LocalCare.showView === 'function') {
      window.LocalCare.showView('signup');
      return;
    }
=======
>>>>>>> Stashed changes
    setMode('signup');
    document.getElementById('authDialog')?.showModal();
  }

  function openAuthModal() {
    openLogin();
  }

  function togglePasswordVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    if (input.type === 'password') {
      input.type = 'text';
      btn.textContent = 'Hide';
    } else {
      input.type = 'password';
      btn.textContent = 'Show';
    }
  }

  function showAlert(message, type = 'error') {
<<<<<<< Updated upstream
    const banners = [
      document.getElementById('authAlertBanner'),
      document.getElementById('pageAuthAlertBanner')
    ].filter(Boolean);

    banners.forEach(banner => {
      banner.style.display = 'block';
      if (type === 'error') {
        banner.style.background = 'rgba(239, 68, 68, 0.12)';
        banner.style.color = '#dc2626';
        banner.style.border = '1px solid rgba(239, 68, 68, 0.3)';
        banner.innerHTML = `⚠️ ${message}`;
      } else {
        banner.style.background = 'rgba(16, 185, 129, 0.12)';
        banner.style.color = '#059669';
        banner.style.border = '1px solid rgba(16, 185, 129, 0.3)';
        banner.innerHTML = `✅ ${message}`;
      }
    });
  }

  function clearAlert() {
    const banners = [
      document.getElementById('authAlertBanner'),
      document.getElementById('pageAuthAlertBanner')
    ].filter(Boolean);

    banners.forEach(banner => {
      banner.style.display = 'none';
      banner.textContent = '';
    });
=======
    const banner = document.getElementById('authAlertBanner');
    if (!banner) return;
    banner.style.display = 'block';
    if (type === 'error') {
      banner.style.background = 'rgba(239, 68, 68, 0.12)';
      banner.style.color = '#dc2626';
      banner.style.border = '1px solid rgba(239, 68, 68, 0.3)';
      banner.innerHTML = `⚠️ ${message}`;
    } else {
      banner.style.background = 'rgba(16, 185, 129, 0.12)';
      banner.style.color = '#059669';
      banner.style.border = '1px solid rgba(16, 185, 129, 0.3)';
      banner.innerHTML = `✅ ${message}`;
    }
  }

  function clearAlert() {
    const banner = document.getElementById('authAlertBanner');
    if (banner) {
      banner.style.display = 'none';
      banner.textContent = '';
    }
>>>>>>> Stashed changes
  }

  async function handleLogin(e) {
    e.preventDefault();
    clearAlert();

<<<<<<< Updated upstream
    const isPage = e?.target?.id === 'pageLoginForm';
    const identifier = (isPage
      ? document.getElementById('pageLoginIdentifier')?.value
      : document.getElementById('loginIdentifier')?.value
    )?.trim();

    const password = isPage
      ? document.getElementById('pageLoginPassword')?.value
      : document.getElementById('loginPassword')?.value;

    const submitBtn = isPage
      ? document.getElementById('pageLoginSubmitBtn')
      : document.getElementById('loginSubmitBtn');
=======
    const identifier = document.getElementById('loginIdentifier')?.value.trim();
    const password = document.getElementById('loginPassword')?.value;
    const submitBtn = document.getElementById('loginSubmitBtn');
>>>>>>> Stashed changes

    if (!identifier || !password) {
      showAlert('Please enter both email/phone and password');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Logging in...';
    }

    try {
      const url = getApiUrl('/api/auth/login');
      let res;
      try {
        res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, password })
        });
      } catch (netErr) {
        throw new Error('Unable to connect to LocalCare backend server. Please run "start-server.bat" or "node server.js" to start the server on http://localhost:3000.');
      }

      let data = null;
      try {
        const text = await res.text();
        data = text ? JSON.parse(text) : null;
      } catch (parseErr) {
        data = null;
      }

      if (!res.ok) {
        if (data && (data.error || data.message)) {
          throw new Error(data.error || data.message);
        } else if (res.status === 404 || res.status === 405 || !data) {
          throw new Error('LocalCare backend server is not running on http://localhost:3000. Please start the backend server via "start-server.bat" or "node server.js" and visit http://localhost:3000.');
        } else {
          throw new Error(`Server returned error status ${res.status}`);
        }
      }

      if (!data || !data.user || !data.token) {
        throw new Error('Unexpected authentication response from server.');
      }

      setSession(data.token, data.user, data.profile);
      document.getElementById('authDialog')?.close();

      const userName = (data.profile && data.profile.full_name) || data.user.email.split('@')[0];
      if (window.LocalCare && window.LocalCare.showToast) {
        window.LocalCare.showToast(`✅ Welcome back, ${userName}! Logged in successfully.`, 'success');
      }

      if (window.UserHistory) {
        window.UserHistory.recordActivity('auth', `Logged in to account (${userName})`, { email: data.user.email });
      }

      // Immediately display the User Dashboard!
      if (window.LocalCare && typeof window.LocalCare.showView === 'function') {
        window.LocalCare.showView('dashboard', 'bookings');
      }
    } catch (err) {
      showAlert(err.message, 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Log In to LocalCare ➔';
      }
    }
  }

  async function handleSignup(e) {
    e.preventDefault();
    clearAlert();

<<<<<<< Updated upstream
    const isPage = e?.target?.id === 'pageSignupForm';
    const fullName = (isPage ? document.getElementById('pageSignupFullName') : document.getElementById('signupFullName'))?.value?.trim();
    const email = (isPage ? document.getElementById('pageSignupEmail') : document.getElementById('signupEmail'))?.value?.trim();
    const mobile = (isPage ? document.getElementById('pageSignupMobile') : document.getElementById('signupMobile'))?.value?.trim();
    const password = isPage ? document.getElementById('pageSignupPassword')?.value : document.getElementById('signupPassword')?.value;
    const address = (isPage ? document.getElementById('pageSignupAddress') : document.getElementById('signupAddress'))?.value?.trim();
    const state = isPage ? document.getElementById('pageSignupState')?.value : document.getElementById('signupState')?.value;
    const district = (isPage ? document.getElementById('pageSignupDistrict') : document.getElementById('signupDistrict'))?.value?.trim();
    const city = (isPage ? document.getElementById('pageSignupCity') : document.getElementById('signupCity'))?.value?.trim();
    const pincode = (isPage ? document.getElementById('pageSignupPincode') : document.getElementById('signupPincode'))?.value?.trim();
    const submitBtn = isPage ? document.getElementById('pageSignupSubmitBtn') : document.getElementById('signupSubmitBtn');
=======
    const fullName = document.getElementById('signupFullName')?.value.trim();
    const email = document.getElementById('signupEmail')?.value.trim();
    const mobile = document.getElementById('signupMobile')?.value.trim();
    const password = document.getElementById('signupPassword')?.value;
    const address = document.getElementById('signupAddress')?.value.trim();
    const state = document.getElementById('signupState')?.value;
    const district = document.getElementById('signupDistrict')?.value.trim();
    const city = document.getElementById('signupCity')?.value.trim();
    const pincode = document.getElementById('signupPincode')?.value.trim();
    const submitBtn = document.getElementById('signupSubmitBtn');
>>>>>>> Stashed changes

    if (!fullName || !email || !mobile || !password || !address || !state || !district || !city || !pincode) {
      showAlert('Please fill in all required fields.');
      return;
    }

    if (mobile.replace(/\D/g, '').length !== 10) {
      showAlert('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (pincode.replace(/\D/g, '').length !== 6) {
      showAlert('Please enter a valid 6-digit PIN code.');
      return;
    }

    if (password.length < 6) {
      showAlert('Password must be at least 6 characters long.');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating Account...';
    }

    try {
      const url = getApiUrl('/api/auth/register');
      let res;
      try {
        res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName,
            email,
            phone: `+91 ${mobile}`,
            password,
            address,
            state,
            district,
            city,
            pincode,
            role: 'customer'
          })
        });
      } catch (netErr) {
        throw new Error('Unable to connect to LocalCare backend server. Please run "start-server.bat" or "node server.js" to start the server on http://localhost:3000.');
      }

      let data = null;
      try {
        const text = await res.text();
        data = text ? JSON.parse(text) : null;
      } catch (parseErr) {
        data = null;
      }

      if (!res.ok) {
        if (data && (data.error || data.message)) {
          throw new Error(data.error || data.message);
        } else if (res.status === 404 || res.status === 405 || !data) {
          throw new Error('LocalCare backend server is not running on http://localhost:3000. Please start the backend server via "start-server.bat" or "node server.js" and visit http://localhost:3000.');
        } else {
          throw new Error(`Registration failed (status ${res.status}).`);
        }
      }

      if (!data || !data.user || !data.token) {
        throw new Error('Unexpected registration response from server.');
      }

      setSession(data.token, data.user, data.profile);
      document.getElementById('authDialog')?.close();

      if (window.LocalCare && window.LocalCare.showToast) {
        window.LocalCare.showToast(`🎉 Welcome to LocalCare, ${fullName}! Your account is active.`, 'success');
      }

      if (window.UserHistory) {
        window.UserHistory.recordActivity('auth', `Created new account: ${fullName}`, { email, city });
      }

      // Immediately display the User Dashboard!
      if (window.LocalCare && typeof window.LocalCare.showView === 'function') {
        window.LocalCare.showView('dashboard', 'profile');
      }
    } catch (err) {
      showAlert(err.message, 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create My LocalCare Account ➔';
      }
    }
  }

  async function logout() {
    const user = getUser();
    const token = getToken();

    if (token) {
      try {
        await fetch(getApiUrl('/api/auth/logout'), {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      } catch (e) {}
    }

    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    syncSession();

    if (window.LocalCare && window.LocalCare.showToast) {
      window.LocalCare.showToast('👋 You have been logged out successfully.', 'info');
    }

    // Close any opened user dashboard dialog
    document.getElementById('userDashboardDialog')?.close();

    // Immediately return to the Welcome Page!
    if (window.LocalCare && typeof window.LocalCare.showView === 'function') {
      window.LocalCare.showView('welcome');
    }
  }

  return {
    init,
    openLogin,
    openSignup,
    openAuthModal,
    setMode,
<<<<<<< Updated upstream
    setPageMode,
=======
>>>>>>> Stashed changes
    togglePasswordVisibility,
    logout,
    getToken,
    getUser,
    isAuthenticated,
    getApiUrl,
    syncSession
  };
})();
