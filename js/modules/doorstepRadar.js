/* ==========================================================================
   Local Care - Doorstep Live Radar Floating HUD Module
   Real-time floating dispatch radar that stays docked at the bottom of the screen.
   Gives users instant 1-click access to the Uber/Swiggy-style GPS Map tracker.
   ========================================================================== */

window.DoorstepRadar = (function () {
  'use strict';

  let radarEl = null;
  let isMinimized = false;
  let etaCountdown = 6; // minutes
  let interval = null;

  function init() {
    renderRadar();
    startCountdown();
  }

  function renderRadar() {
    if (document.getElementById('doorstepRadarDock')) return;

    radarEl = document.createElement('div');
    radarEl.id = 'doorstepRadarDock';
    radarEl.className = 'doorstep-radar-dock';
    radarEl.setAttribute('role', 'region');
    radarEl.setAttribute('aria-label', 'Live Service Dispatch Radar');

    radarEl.innerHTML = `
      <div class="radar-inner" onclick="window.DoorstepRadar.openTracking()">
        <div class="radar-pulse-beacon">
          <span class="beacon-core">🛵</span>
          <span class="beacon-wave"></span>
        </div>

        <div class="radar-info-col">
          <div class="radar-title-row">
            <strong class="radar-tech-name">Suresh Gowda</strong>
            <span class="radar-status-badge">En Route</span>
            <span class="radar-eta" id="radarEtaText">${etaCountdown} min</span>
          </div>
          <div class="radar-sub-row">
            <span class="radar-service-type">AC Deep Cleaning</span> • 
            <span class="radar-vehicle-tag">KA-01-EA-4921</span> • 
            <span class="radar-otp-tag">OTP: <strong>7014</strong></span>
          </div>
        </div>

        <div class="radar-actions">
          <button class="radar-track-btn" title="Open Full Screen GPS Map Navigation">
            <span>📍</span> Track Live
          </button>
          <button class="radar-minimize-btn" onclick="event.stopPropagation(); window.DoorstepRadar.toggleMinimize();" title="Minimize Radar">
            ✕
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(radarEl);
  }

  function startCountdown() {
    if (interval) clearInterval(interval);
    interval = setInterval(() => {
      if (etaCountdown > 1) {
        etaCountdown--;
        const el = document.getElementById('radarEtaText');
        if (el) el.textContent = `${etaCountdown} min`;
      }
    }, 45000); // realistic slow decrement
  }

  function toggleMinimize() {
    isMinimized = !isMinimized;
    if (radarEl) {
      radarEl.classList.toggle('minimized', isMinimized);
    }
  }

  function openTracking() {
    if (window.SoundFX && window.SoundFX.playClick) window.SoundFX.playClick();
    if (window.TrackingEngine && typeof window.TrackingEngine.openTrackingModal === 'function') {
      window.TrackingEngine.openTrackingModal({
        id: 'LC-BK-9481',
        serviceName: 'AC Power Jet Wash & Chemical Clean',
        address: '42, 5th Cross, Koramangala / Kadri, Mangaluru',
        otp: '7014',
        technician: {
          name: 'Suresh Gowda',
          photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&q=80',
          vehicle: 'KA-01-EA-4921 (Hero Splendor)'
        }
      });
    } else if (window.UserDashboard) {
      window.UserDashboard.openDashboard('bookings');
    }
  }

  return {
    init,
    toggleMinimize,
    openTracking
  };
})();

// Auto-initialize when DOM ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.DoorstepRadar.init);
  } else {
    window.DoorstepRadar.init();
  }
}
