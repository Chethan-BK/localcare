/* ==========================================================================
   LocalCare Infinity - Interactive Canvas Scratch-Card Rewards Engine
   Scratchable metallic silver foil with procedural coin sound, live progress,
   celebration confetti burst, and 1-click booking voucher auto-application.
   ========================================================================== */

window.ScratchRewards = (function () {
  'use strict';

  const COUPONS = [
    { code: 'CARE400', discount: '₹400 OFF', title: 'Deep Cleaning & AC Jet Servicing', desc: 'Valid on bookings above ₹999 across all verified pros.' },
    { code: 'FLASHFREE', discount: 'FREE ₹199', title: '15-Minute Emergency Flash Inspection', desc: 'Zero dispatch fee for electrical, tyre & plumbing emergencies.' },
    { code: 'DENTAL500', discount: '₹500 OFF', title: 'Dental Consultation & Scaling', desc: 'Exclusive discount with top clinics in your selected city.' },
    { code: 'SHIELD100', discount: '100% COVER', title: 'LocalCare ₹10,000 Protection Shield', desc: 'Complimentary premium property & revisit protection.' }
  ];

  let currentCoupon = null;
  let canvas = null;
  let ctx = null;
  let isScratching = false;
  let isRevealed = false;
  let scratchedPixels = 0;
  let totalPixels = 0;

  function init() {
    renderScratchDialog();
  }

  function openRewards() {
    const randomIdx = Math.floor(Math.random() * COUPONS.length);
    currentCoupon = COUPONS[randomIdx];
    isRevealed = false;

    const dialog = document.getElementById('scratchRewardsDialog');
    if (dialog) {
      updateCouponBackground();
      initCanvasFoil();
      dialog.showModal();
      if (window.SoundFX) window.SoundFX.playSuccess();
    }
  }

  function renderScratchDialog() {
    if (document.getElementById('scratchRewardsDialog')) return;

    const dialog = document.createElement('dialog');
    dialog.id = 'scratchRewardsDialog';
    dialog.className = 'app-dialog scratch-dialog';
    dialog.innerHTML = `
      <div class="dialog-content-wrapper scratch-modal-wrapper">
        <div class="scratch-modal-header">
          <div style="display: flex; align-items: center; gap: 0.6rem;">
            <span style="font-size: 1.6rem;">🎁</span>
            <div>
              <h3 class="dialog-title" style="color: #ffffff; margin: 0;">CareRewards Daily Scratch Card</h3>
              <small style="color: rgba(255,255,255,0.85);">Scratch with mouse or finger to reveal your surprise discount</small>
            </div>
          </div>
          <button class="dialog-close-btn" style="color: #ffffff;" onclick="document.getElementById('scratchRewardsDialog').close()">✕</button>
        </div>

        <div class="dialog-body scratch-modal-body">
          <div class="scratch-card-arena" id="scratchCardArena">
            <!-- Underneath Reward Layer -->
            <div class="scratch-reward-layer" id="scratchRewardLayer">
              <span class="scratch-glow-star">✨</span>
              <div class="scratch-discount-badge" id="scratchDiscountBadge">₹400 OFF</div>
              <h4 class="scratch-reward-title" id="scratchRewardTitle">Exclusive CareReward</h4>
              <p class="scratch-reward-desc" id="scratchRewardDesc">Valid on all verified local pros</p>
              <div class="scratch-coupon-code-box">
                <span class="scratch-code-label">COUPON CODE:</span>
                <strong class="scratch-code-text" id="scratchCodeText">CARE400</strong>
              </div>
            </div>

            <!-- Top Scratchable Canvas Foil Layer -->
            <canvas id="scratchCanvas" class="scratch-canvas" width="340" height="220"></canvas>
          </div>

          <div class="scratch-hint-bar" id="scratchHintBar">
            <span class="scratch-coin-icon">🪙</span>
            <span>Scratch the silver foil above to claim your reward!</span>
          </div>

          <div class="scratch-revealed-actions" id="scratchActions" style="display: none;">
            <button class="action-btn action-btn-primary scratch-apply-btn" onclick="window.ScratchRewards.copyAndApply()">
              <span>🎉</span> Copy & Apply Code Now ➔
            </button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(dialog);
  }

  function updateCouponBackground() {
    if (!currentCoupon) return;
    const badge = document.getElementById('scratchDiscountBadge');
    const title = document.getElementById('scratchRewardTitle');
    const desc = document.getElementById('scratchRewardDesc');
    const code = document.getElementById('scratchCodeText');
    const actions = document.getElementById('scratchActions');
    const hint = document.getElementById('scratchHintBar');

    if (badge) badge.textContent = currentCoupon.discount;
    if (title) title.textContent = currentCoupon.title;
    if (desc) desc.textContent = currentCoupon.desc;
    if (code) code.textContent = currentCoupon.code;
    if (actions) actions.style.display = 'none';
    if (hint) {
      hint.style.display = 'flex';
      hint.innerHTML = `<span class="scratch-coin-icon">🪙</span> <span>Scratch the silver foil above to claim your reward!</span>`;
    }
  }

  function initCanvasFoil() {
    canvas = document.getElementById('scratchCanvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    totalPixels = width * height;
    scratchedPixels = 0;

    // Reset composite mode
    ctx.globalCompositeOperation = 'source-over';

    // Draw metallic silver foil pattern
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#cbd5e1');
    grad.addColorStop(0.2, '#f1f5f9');
    grad.addColorStop(0.4, '#94a3b8');
    grad.addColorStop(0.6, '#e2e8f0');
    grad.addColorStop(0.8, '#cbd5e1');
    grad.addColorStop(1, '#64748b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Decorative foil stamp
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, width - 20, height - 20);

    ctx.fillStyle = '#475569';
    ctx.font = 'bold 16px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🪙 SCRATCH HERE TO WIN 🪙', width / 2, height / 2 - 12);

    ctx.fillStyle = '#64748b';
    ctx.font = '12px Plus Jakarta Sans, sans-serif';
    ctx.fillText('LocalCare Infinity Daily CareReward', width / 2, height / 2 + 14);
    ctx.restore();

    attachScratchListeners();
  }

  function attachScratchListeners() {
    if (!canvas) return;

    // Remove existing
    canvas.onmousedown = onPointerDown;
    canvas.onmousemove = onPointerMove;
    window.onmouseup = onPointerUp;

    canvas.ontouchstart = (e) => {
      e.preventDefault();
      onPointerDown(e.touches[0]);
    };
    canvas.ontouchmove = (e) => {
      e.preventDefault();
      onPointerMove(e.touches[0]);
    };
    canvas.ontouchend = onPointerUp;
  }

  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  function onPointerDown(e) {
    if (isRevealed) return;
    isScratching = true;
    scratchAt(e);
  }

  function onPointerMove(e) {
    if (!isScratching || isRevealed) return;
    scratchAt(e);
    playScratchSound();
  }

  function onPointerUp() {
    isScratching = false;
    checkProgress();
  }

  function scratchAt(e) {
    if (!ctx) return;
    const pos = getCanvasPos(e);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  function checkProgress() {
    if (isRevealed || !ctx) return;

    // Sample pixels in increments of 16 for high performance
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    let transparent = 0;
    const totalSampled = data.length / 4 / 8;

    for (let i = 3; i < data.length; i += 32) {
      if (data[i] === 0) transparent++;
    }

    const percent = Math.round((transparent / totalSampled) * 100);

    if (percent > 40) {
      revealFull();
    }
  }

  function revealFull() {
    if (isRevealed) return;
    isRevealed = true;

    // Clear entire canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const actions = document.getElementById('scratchActions');
    const hint = document.getElementById('scratchHintBar');
    if (actions) actions.style.display = 'block';
    if (hint) {
      hint.innerHTML = `<span style="color: #10b981; font-weight: 700;">🎉 Congratulations! Reward unlocked!</span>`;
    }

    if (window.CelebrationEngine) {
      window.CelebrationEngine.celebrate(`You unlocked ${currentCoupon.discount} with code ${currentCoupon.code}!`);
    } else if (window.SoundFX) {
      window.SoundFX.playSuccess();
    }
  }

  function playScratchSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const actx = new AudioCtx();
      const osc = actx.createOscillator();
      const gain = actx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300 + Math.random() * 200, actx.currentTime);
      gain.gain.setValueAtTime(0.02, actx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.04);

      osc.connect(gain);
      gain.connect(actx.destination);
      osc.start();
      osc.stop(actx.currentTime + 0.05);
    } catch (_) {}
  }

  function copyAndApply() {
    if (!currentCoupon) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(currentCoupon.code).catch(() => {});
    }

    const dialog = document.getElementById('scratchRewardsDialog');
    if (dialog) dialog.close();

    if (window.LocalCare) {
      window.LocalCare.showToast(`Coupon ${currentCoupon.code} copied & applied to your next booking!`, 'success', 5000);
      window.LocalCare.applyCartCoupon(currentCoupon.code);
    }
  }

  return {
    init,
    openRewards,
    copyAndApply
  };
})();

// Auto initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => window.ScratchRewards?.init());
} else {
  window.ScratchRewards?.init();
}
