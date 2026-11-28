/* ==========================================================================
   Local Care - 15-Minute Express Flash Services Instant Dispatch Hub
   Rapid response guaranteed doorstep arrival under 15 minutes for urgent fixes:
   Lockouts, tyre punctures, sudden pipe bursts, MCB tripping & emergency leaks.
   ========================================================================== */

window.FlashDispatch = (function () {
  'use strict';

  const FLASH_SERVICES = [
    {
      id: 'puncture',
      icon: '🚗',
      title: 'Flat Tyre & Puncture Rescue',
      eta: '9 mins',
      rate: '₹199',
      techName: 'Manjunath Auto Mobile',
      vehicle: 'KA-19-MC-8841',
      badge: 'Nearest (1.2 km away)'
    },
    {
      id: 'pipe_burst',
      icon: '🚰',
      title: 'Sudden Pipe Burst & Tank Overflow',
      eta: '11 mins',
      rate: '₹299',
      techName: 'Suresh Master Plumber',
      vehicle: 'KA-01-EA-4921',
      badge: 'Express Plumber Ready'
    },
    {
      id: 'mcb_trip',
      icon: '⚡',
      title: 'MCB Tripping & Burnt Power Socket',
      eta: '12 mins',
      rate: '₹249',
      techName: 'Kiran Certified Electrician',
      vehicle: 'KA-19-HB-3120',
      badge: 'Tools Loaded • On Bike'
    },
    {
      id: 'lockout',
      icon: '🔑',
      title: 'Door Lockout & Lost Key Rescue',
      eta: '14 mins',
      rate: '₹349',
      techName: 'Express Locksmith Care',
      vehicle: 'KA-04-NX-1092',
      badge: 'Police KYC Verified'
    },
    {
      id: 'ac_water',
      icon: '❄️',
      title: 'AC Indoor Water Pouring & Tripping',
      eta: '15 mins',
      rate: '₹399',
      techName: 'CoolBreeze Jet Team',
      vehicle: 'KA-19-AC-4591',
      badge: 'Fast Response Certified'
    }
  ];

  let selectedService = FLASH_SERVICES[0];
  let dispatchCountdown = 15 * 60; // 15:00 minutes
  let countdownTimer = null;
  let isDispatched = false;

  function init() {
    renderFlashModalShell();
  }

  function renderFlashModalShell() {
    if (document.getElementById('flashDispatchDialog')) return;

    const dialog = document.createElement('dialog');
    dialog.id = 'flashDispatchDialog';
    dialog.className = 'app-dialog flash-dispatch-dialog';
    dialog.setAttribute('aria-labelledby', 'flashTitle');

    dialog.innerHTML = `
      <div class="dialog-content-wrapper flash-modal-wrapper">
        <div class="dialog-header flash-header">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <div class="flash-lightning-box">
              <span class="flash-icon">⚡</span>
              <span class="flash-pulse-ring"></span>
            </div>
            <div>
              <div style="display: flex; align-items: center; gap: 0.5rem;">
                <h3 class="dialog-title" id="flashTitle">15-Minute Express Flash Dispatch</h3>
                <span class="flash-live-badge">GUARANTEED SPEED</span>
              </div>
              <small style="color: var(--text-secondary);">
                Emergency technician dispatched to your doorstep within 15 minutes or get ₹100 cashback
              </small>
            </div>
          </div>
          <button class="dialog-close-btn" onclick="window.FlashDispatch.closeModal()">✕</button>
        </div>

        <div class="dialog-body flash-body" id="flashBodyContent">
          <!-- Populated dynamically -->
        </div>
      </div>
    `;

    document.body.appendChild(dialog);
  }

  function openModal(serviceId = 'pipe_burst') {
    renderFlashModalShell();
    const match = FLASH_SERVICES.find(s => s.id === serviceId) || FLASH_SERVICES[0];
    selectedService = match;
    isDispatched = false;
    renderContent();

    const dialog = document.getElementById('flashDispatchDialog');
    if (dialog) dialog.showModal();
    if (window.SoundFX && window.SoundFX.playClick) window.SoundFX.playClick();
  }

  function closeModal() {
    if (countdownTimer) clearInterval(countdownTimer);
    const dialog = document.getElementById('flashDispatchDialog');
    if (dialog) dialog.close();
  }

  function selectService(serviceId) {
    const match = FLASH_SERVICES.find(s => s.id === serviceId);
    if (match) {
      selectedService = match;
      renderContent();
    }
  }

  function renderContent() {
    const body = document.getElementById('flashBodyContent');
    if (!body) return;

    if (isDispatched) {
      // Dispatched Active State with Countdown Clock & Map Tracker
      body.innerHTML = `
        <div class="flash-active-dispatch-card">
          <div class="flash-countdown-banner">
            <div class="countdown-clock-box">
              <span class="countdown-clock-label">GUARANTEED ARRIVAL IN</span>
              <div class="countdown-clock-digits" id="flashClockDigits">14:52</div>
            </div>
            <div class="countdown-guarantee-seal">
              <span>🛡️</span>
              <small>₹100 Cashback if >15 min</small>
            </div>
          </div>

          <div class="flash-tech-assigned-strip">
            <div class="flash-tech-avatar">🛵</div>
            <div class="flash-tech-info">
              <h4>${selectedService.techName}</h4>
              <p>${selectedService.vehicle} • Verified Emergency Responder</p>
              <div class="flash-otp-badge">Doorstep OTP: <strong>8194</strong></div>
            </div>
            <div class="flash-status-live">
              <span class="live-dot-pulse"></span>
              <strong>EN ROUTE</strong>
            </div>
          </div>

          <div class="flash-action-row" style="margin-top: 1.25rem; display: flex; gap: 0.75rem;">
            <button class="action-btn action-btn-primary" style="flex: 1;" onclick="window.FlashDispatch.trackOnMap()">
              📍 Track on Live GPS Radar
            </button>
            <button class="action-btn action-btn-outline" onclick="window.FlashDispatch.callTech()">
              📞 Call Responder
            </button>
          </div>
        </div>
      `;
      startClock();
    } else {
      // Service Selection Grid
      body.innerHTML = `
        <div class="flash-services-grid">
          ${FLASH_SERVICES.map(s => `
            <div class="flash-service-item ${s.id === selectedService.id ? 'active' : ''}" onclick="window.FlashDispatch.selectService('${s.id}')">
              <div class="flash-service-icon">${s.icon}</div>
              <div class="flash-service-meta">
                <strong>${s.title}</strong>
                <span class="flash-service-sub">${s.badge} • ${s.eta}</span>
              </div>
              <div class="flash-service-price">
                <span>Starts</span>
                <strong>${s.rate}</strong>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="flash-guarantee-banner">
          <span class="shield-gold-icon">⏱️</span>
          <div>
            <strong>15-Minute Doorstep SLA Guarantee</strong>
            <p>Our dedicated rapid-response two-wheeler fleet reaches your PIN code in 15 mins. If delayed, ₹100 auto-credited to your wallet.</p>
          </div>
        </div>

        <div class="flash-dispatch-btn-row">
          <button class="action-btn action-btn-primary flash-instant-btn" onclick="window.FlashDispatch.confirmDispatch()">
            <span>⚡</span> Dispatch Nearest Pro Now (${selectedService.eta})
          </button>
        </div>
      `;
    }
  }

  function startClock() {
    if (countdownTimer) clearInterval(countdownTimer);
    dispatchCountdown = 14 * 60 + 52;
    countdownTimer = setInterval(() => {
      if (dispatchCountdown > 0) {
        dispatchCountdown--;
        const m = String(Math.floor(dispatchCountdown / 60)).padStart(2, '0');
        const s = String(dispatchCountdown % 60).padStart(2, '0');
        const el = document.getElementById('flashClockDigits');
        if (el) el.textContent = `${m}:${s}`;
      } else {
        clearInterval(countdownTimer);
      }
    }, 1000);
  }

  function confirmDispatch() {
    isDispatched = true;
    renderContent();
    if (window.CelebrationEngine && window.CelebrationEngine.celebrate) {
      window.CelebrationEngine.celebrate(`⚡ Dispatch confirmed! ${selectedService.techName} will arrive in ${selectedService.eta}.`);
    } else if (window.SoundFX) {
      window.SoundFX.playSuccess();
    }
  }

  function trackOnMap() {
    closeModal();
    if (window.DoorstepRadar && window.DoorstepRadar.openTracking) {
      window.DoorstepRadar.openTracking();
    } else if (window.TrackingEngine && window.TrackingEngine.openTrackingModal) {
      window.TrackingEngine.openTrackingModal();
    }
  }

  function callTech() {
    if (window.LocalCare && window.LocalCare.showToast) {
      window.LocalCare.showToast(`Connecting to ${selectedService.techName} (KA-19-MC-8841)...`, 'info');
    }
  }

  return {
    init,
    openModal,
    closeModal,
    selectService,
    confirmDispatch,
    trackOnMap,
    callTech
  };
})();

// Auto-initialize when DOM ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.FlashDispatch.init);
  } else {
    window.FlashDispatch.init();
  }
}
