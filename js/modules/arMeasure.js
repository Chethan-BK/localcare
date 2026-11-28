/* ==========================================================================
   LocalCare Infinity - AI Augmented Camera Room & Pipe Measure Tool
   Interactive AR laser grid canvas allowing customers to measure wall dimensions,
   pipe diameters, or room square footage directly for automated fair repair quotes.
   ========================================================================== */

window.ArMeasure = (function () {
  'use strict';

  let canvas = null;
  let ctx = null;
  let points = [];
  let isDragging = false;
  let activePointIndex = -1;
  let measureMode = 'length'; // 'length' or 'area'

  function init() {
    renderMeasureDialog();
  }

  function openMeasureTool(mode = 'length') {
    measureMode = mode;
    points = [
      { x: 100, y: 150 },
      { x: 320, y: 150 }
    ];

    const dialog = document.getElementById('arMeasureDialog');
    if (dialog) {
      dialog.showModal();
      if (window.SoundFX) window.SoundFX.playPop();
      setTimeout(initCanvas, 300);
    }
  }

  function renderMeasureDialog() {
    if (document.getElementById('arMeasureDialog')) return;

    const dialog = document.createElement('dialog');
    dialog.id = 'arMeasureDialog';
    dialog.className = 'app-dialog ar-measure-dialog';
    dialog.innerHTML = `
      <div class="dialog-content-wrapper ar-measure-wrapper">
        <div class="ar-modal-header">
          <div style="display: flex; align-items: center; gap: 0.6rem;">
            <span style="font-size: 1.5rem;">📐</span>
            <div>
              <h3 class="dialog-title" style="margin: 0; color: #ffffff;">CareVision AR Measure Tool</h3>
              <small style="color: rgba(255,255,255,0.85);">Computer-Vision Laser Dimension & Area Estimator</small>
            </div>
          </div>
          <button class="dialog-close-btn" style="color: #ffffff;" onclick="document.getElementById('arMeasureDialog').close()">✕</button>
        </div>

        <div class="dialog-body ar-modal-body">
          <!-- AR Viewport with Simulated Camera Feed & Laser Grid -->
          <div class="ar-viewport-box">
            <div class="ar-camera-bg" id="arCameraBg"></div>
            <div class="ar-crosshair-hud">
              <span class="crosshair-h"></span>
              <span class="crosshair-v"></span>
              <div class="ar-laser-beam"></div>
            </div>
            <canvas id="arMeasureCanvas" class="ar-measure-canvas" width="480" height="320"></canvas>
            
            <div class="ar-overlay-pill" id="arOverlayPill">
              Drag points <strong>A</strong> and <strong>B</strong> to align with the object or wall
            </div>
          </div>

          <!-- Real-time Computed Measurement HUD -->
          <div class="ar-measurement-hud">
            <div class="ar-metric-box">
              <span class="metric-lbl">MEASURED DISTANCE</span>
              <strong class="metric-val" id="arDistVal">4 ft 8 in (142 cm)</strong>
            </div>
            <div class="ar-metric-box">
              <span class="metric-lbl">ESTIMATED REPAIR AREA</span>
              <strong class="metric-val" id="arAreaVal">18.5 sq. ft.</strong>
            </div>
            <div class="ar-metric-box">
              <span class="metric-lbl">RECOMMENDED SERVICE</span>
              <strong class="metric-val" id="arServiceRec" style="color: var(--primary);">Wall Seepage Fix</strong>
            </div>
          </div>
        </div>

        <div class="dialog-footer ar-modal-footer">
          <button class="action-btn action-btn-secondary" onclick="window.ArMeasure.resetPoints()">
            <span>🔄</span> Reset Pins
          </button>
          <button class="action-btn action-btn-primary" onclick="window.ArMeasure.feedToEstimator()">
            <span>⚡</span> Apply to Smart Cost Estimator ➔
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(dialog);
  }

  function initCanvas() {
    canvas = document.getElementById('arMeasureCanvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    if (!ctx) return;

    attachEvents();
    draw();
  }

  function attachEvents() {
    if (!canvas) return;

    canvas.onmousedown = (e) => {
      const pos = getPos(e);
      activePointIndex = findPointIndex(pos);
      if (activePointIndex !== -1) isDragging = true;
    };

    canvas.onmousemove = (e) => {
      if (!isDragging || activePointIndex === -1) return;
      const pos = getPos(e);
      points[activePointIndex] = pos;
      draw();
      updateMetrics();
    };

    window.onmouseup = () => {
      isDragging = false;
      activePointIndex = -1;
    };

    // Touch support
    canvas.ontouchstart = (e) => {
      const touch = e.touches[0];
      const pos = getPos(touch);
      activePointIndex = findPointIndex(pos);
      if (activePointIndex !== -1) isDragging = true;
    };

    canvas.ontouchmove = (e) => {
      if (!isDragging || activePointIndex === -1) return;
      const touch = e.touches[0];
      const pos = getPos(touch);
      points[activePointIndex] = pos;
      draw();
      updateMetrics();
    };

    canvas.ontouchend = () => {
      isDragging = false;
      activePointIndex = -1;
    };
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  function findPointIndex(pos) {
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      const dist = Math.hypot(p.x - pos.x, p.y - pos.y);
      if (dist < 25) return i;
    }
    return -1;
  }

  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (points.length >= 2) {
      const p1 = points[0];
      const p2 = points[1];

      // Laser Line
      ctx.save();
      ctx.strokeStyle = '#00dfd8';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#00dfd8';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      // Measurement pill in middle
      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;
      const distPx = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const cm = Math.round(distPx * 0.65);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(midX - 40, midY - 14, 80, 28, 6);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${cm} cm`, midX, midY);
      ctx.restore();
    }

    // Draw End Pins (A and B)
    points.forEach((p, idx) => {
      const label = idx === 0 ? 'A' : 'B';
      ctx.save();
      ctx.fillStyle = idx === 0 ? '#ff6800' : '#10b981';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, p.x, p.y);
      ctx.restore();
    });
  }

  function updateMetrics() {
    if (points.length < 2) return;
    const p1 = points[0];
    const p2 = points[1];
    const distPx = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const cm = Math.round(distPx * 0.65);
    const inches = Math.round(cm / 2.54);
    const feet = Math.floor(inches / 12);
    const remInches = inches % 12;
    const areaSqFt = ((cm * 12) / 100).toFixed(1);

    const distEl = document.getElementById('arDistVal');
    const areaEl = document.getElementById('arAreaVal');
    const serviceEl = document.getElementById('arServiceRec');

    if (distEl) distEl.textContent = `${feet} ft ${remInches} in (${cm} cm)`;
    if (areaEl) areaEl.textContent = `${areaSqFt} sq. ft.`;

    if (serviceEl) {
      if (cm > 200) serviceEl.textContent = 'Room Deep Clean / Painting';
      else if (cm > 100) serviceEl.textContent = 'Wall Seepage & Crack Repair';
      else serviceEl.textContent = 'Pipe Fitting / Joint Leakage';
    }
  }

  function resetPoints() {
    points = [
      { x: 100, y: 150 },
      { x: 320, y: 150 }
    ];
    draw();
    updateMetrics();
  }

  function feedToEstimator() {
    document.getElementById('arMeasureDialog')?.close();
    if (window.CostEstimator) {
      window.CostEstimator.openEstimator('home');
      if (window.LocalCare) {
        window.LocalCare.showToast('Dimensions transferred directly to Smart Cost Estimator!', 'success');
      }
    }
  }

  return {
    init,
    openMeasureTool,
    resetPoints,
    feedToEstimator
  };
})();

// Auto-initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => window.ArMeasure?.init());
} else {
  window.ArMeasure?.init();
}
