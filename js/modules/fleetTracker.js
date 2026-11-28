/* ==========================================================================
   LocalCare Infinity - 3D Live Doorstep GPS Delivery Fleet Tracker
   Real-time moving delivery route simulation with speedometer, battery gauge,
   turn-by-turn road navigation, and direct pro audio/call connect.
   ========================================================================== */

window.FleetTracker = (function () {
  'use strict';

  let mapInstance = null;
  let bikeMarker = null;
  let customerMarker = null;
  let routePolyline = null;
  let animInterval = null;
  let currentStep = 0;
  let etaSeconds = 680; // ~11 mins

  // Sample street coordinate waypoints for route animation (e.g. Bengaluru / Koramangala / Valachil)
  const ROUTE_WAYPOINTS = [
    [12.9352, 77.6245],
    [12.9360, 77.6230],
    [12.9372, 77.6212],
    [12.9385, 77.6190],
    [12.9398, 77.6175],
    [12.9410, 77.6160],
    [12.9422, 77.6148],
    [12.9435, 77.6135]
  ];

  function init() {
    renderFleetDialog();
  }

  function openTracker(techData = null) {
    const tech = techData || {
      name: 'Suresh Gowda',
      trade: 'Master AC & Plumbing Technician',
      vehicle: 'TVS Jupiter • KA-01-EA-4921',
      phone: '+91 98451 98765',
      otp: '5192',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=120&q=80'
    };

    updateTechCard(tech);
    const dialog = document.getElementById('fleetTrackerDialog');
    if (dialog) {
      dialog.showModal();
      if (window.SoundFX) window.SoundFX.playPop();
      setTimeout(initFleetMap, 300);
    }
  }

  function renderFleetDialog() {
    if (document.getElementById('fleetTrackerDialog')) return;

    const dialog = document.createElement('dialog');
    dialog.id = 'fleetTrackerDialog';
    dialog.className = 'app-dialog fleet-tracker-dialog';
    dialog.innerHTML = `
      <div class="dialog-content-wrapper fleet-modal-wrapper">
        <div class="fleet-modal-header">
          <div style="display: flex; align-items: center; gap: 0.65rem;">
            <div class="fleet-pulse-dot"></div>
            <div>
              <h3 class="dialog-title" style="margin: 0; color: #ffffff;">Live Doorstep GPS Radar</h3>
              <small style="color: rgba(255,255,255,0.85);">Real-Time Satellite Dispatch & Speedometer Feed</small>
            </div>
          </div>
          <button class="dialog-close-btn" style="color: #ffffff;" onclick="window.FleetTracker.closeTracker()">✕</button>
        </div>

        <div class="dialog-body fleet-modal-body">
          <!-- Live Telemetry HUD Bar -->
          <div class="fleet-telemetry-strip">
            <div class="fleet-stat-card">
              <span class="fleet-stat-label">LIVE SPEED</span>
              <strong class="fleet-stat-val" id="fleetSpeedVal">34 km/h</strong>
            </div>
            <div class="fleet-stat-card">
              <span class="fleet-stat-label">ESTIMATED ARRIVAL</span>
              <strong class="fleet-stat-val" id="fleetEtaVal" style="color: var(--primary);">11m 20s</strong>
            </div>
            <div class="fleet-stat-card">
              <span class="fleet-stat-label">DISTANCE</span>
              <strong class="fleet-stat-val" id="fleetDistVal">1.4 km</strong>
            </div>
            <div class="fleet-stat-card">
              <span class="fleet-stat-label">PHONE BATTERY</span>
              <strong class="fleet-stat-val" style="color: #10b981;">🔋 89%</strong>
            </div>
          </div>

          <!-- Interactive Leaflet Route Map -->
          <div class="fleet-map-canvas-box" id="fleetMapContainer"></div>

          <!-- Assigned Rider Profile & OTP Card -->
          <div class="fleet-tech-sheet">
            <div class="fleet-tech-left">
              <img id="fleetTechAvatar" src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=120&q=80" alt="Tech" class="fleet-tech-avatar-img" />
              <div>
                <h4 id="fleetTechName" style="margin: 0 0 2px 0;">Suresh Gowda</h4>
                <div id="fleetTechSub" style="font-size: 0.78rem; color: var(--text-muted);">Master AC & Plumbing Technician</div>
                <div id="fleetTechVeh" style="font-size: 0.76rem; font-weight: 700; color: #475569;">KA-01-EA-4921 • Tools Loaded</div>
              </div>
            </div>
            <div class="fleet-tech-right">
              <div class="fleet-otp-pill">
                <small>DOORSTEP OTP</small>
                <strong id="fleetOtpVal">5192</strong>
              </div>
            </div>
          </div>
        </div>

        <div class="dialog-footer fleet-modal-footer">
          <button class="action-btn action-btn-secondary" onclick="window.FleetTracker.callTechnician()">
            <span>📞</span> Call Driver
          </button>
          <button class="action-btn action-btn-primary" onclick="window.FleetTracker.shareLiveRoute()">
            <span>🔗</span> Share Live GPS Route
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(dialog);
  }

  function updateTechCard(tech) {
    const nameEl = document.getElementById('fleetTechName');
    const subEl = document.getElementById('fleetTechSub');
    const vehEl = document.getElementById('fleetTechVeh');
    const avatarEl = document.getElementById('fleetTechAvatar');
    const otpEl = document.getElementById('fleetOtpVal');

    if (nameEl) nameEl.textContent = tech.name;
    if (subEl) subEl.textContent = tech.trade;
    if (vehEl) vehEl.textContent = tech.vehicle;
    if (avatarEl && tech.avatar) avatarEl.src = tech.avatar;
    if (otpEl) otpEl.textContent = tech.otp || '5192';
  }

  function initFleetMap() {
    const container = document.getElementById('fleetMapContainer');
    if (!container || !window.L) return;

    if (mapInstance) {
      mapInstance.remove();
      mapInstance = null;
    }

    const startPos = ROUTE_WAYPOINTS[0];
    mapInstance = window.L.map('fleetMapContainer', {
      zoomControl: true,
      attributionControl: false
    }).setView(startPos, 15);

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19
    }).addTo(mapInstance);

    // Add destination customer marker
    const destPos = ROUTE_WAYPOINTS[ROUTE_WAYPOINTS.length - 1];
    const customerIcon = window.L.divIcon({
      className: 'fleet-custom-icon customer-icon',
      html: '<div class="radar-customer-pin">📍<span class="pulse-ring"></span></div>',
      iconSize: [36, 36],
      iconAnchor: [18, 36]
    });
    customerMarker = window.L.marker(destPos, { icon: customerIcon }).addTo(mapInstance);

    // Add moving bike marker
    const bikeIcon = window.L.divIcon({
      className: 'fleet-custom-icon bike-icon',
      html: '<div class="radar-bike-pin">🛵<span class="bike-aura"></span></div>',
      iconSize: [42, 42],
      iconAnchor: [21, 21]
    });
    bikeMarker = window.L.marker(startPos, { icon: bikeIcon }).addTo(mapInstance);

    // Route line
    routePolyline = window.L.polyline(ROUTE_WAYPOINTS, {
      color: '#ff6800',
      weight: 5,
      opacity: 0.8,
      dashArray: '8, 8'
    }).addTo(mapInstance);

    mapInstance.fitBounds(routePolyline.getBounds(), { padding: [40, 40] });

    startRouteAnimation();
  }

  function startRouteAnimation() {
    if (animInterval) clearInterval(animInterval);
    currentStep = 0;

    animInterval = setInterval(() => {
      currentStep++;
      if (currentStep >= ROUTE_WAYPOINTS.length) {
        currentStep = 0; // Loop or arrive
      }

      const nextPos = ROUTE_WAYPOINTS[currentStep];
      if (bikeMarker) {
        bikeMarker.setLatLng(nextPos);
      }

      // Update telemetry
      const speed = Math.floor(28 + Math.random() * 12);
      const speedEl = document.getElementById('fleetSpeedVal');
      const distEl = document.getElementById('fleetDistVal');
      const etaEl = document.getElementById('fleetEtaVal');

      if (speedEl) speedEl.textContent = `${speed} km/h`;
      const remainingKm = ((ROUTE_WAYPOINTS.length - currentStep) * 0.25).toFixed(1);
      if (distEl) distEl.textContent = `${remainingKm} km`;

      const mins = Math.max(1, Math.round(remainingKm * 4));
      if (etaEl) etaEl.textContent = `${mins}m ${Math.floor(10 + Math.random() * 45)}s`;
    }, 2500);
  }

  function closeTracker() {
    if (animInterval) clearInterval(animInterval);
    document.getElementById('fleetTrackerDialog')?.close();
  }

  function callTechnician() {
    if (window.LocalCare) {
      window.LocalCare.showToast('Connecting encrypted audio bridge to Suresh Gowda (KA-01-EA-4921)...', 'info');
      setTimeout(() => {
        window.LocalCare.showToast('Line Busy: Technician is riding on bike with helmet headset.', 'warning');
      }, 1500);
    }
  }

  function shareLiveRoute() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).then(() => {
        if (window.LocalCare) window.LocalCare.showToast('Live Doorstep Tracking link copied to clipboard!', 'success');
      });
    }
  }

  return {
    init,
    openTracker,
    closeTracker,
    callTechnician,
    shareLiveRoute
  };
})();

// Auto-initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => window.FleetTracker?.init());
} else {
  window.FleetTracker?.init();
}
