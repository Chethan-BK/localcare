/* ==========================================================================
   Local Care - Crazy Visual FX & Physics-Based Micro-Interactions
   Award-winning tactile 3D card tilt, holographic specular glare,
   magnetic button pull, and click cosmic particle bursts.
   ========================================================================== */

window.CrazyAnimations = (function () {
  'use strict';

  // Check user preference for reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init() {
    if (prefersReducedMotion) return;

    init3DCardTilt();
    initMagneticButtons();
    initClickSparkleBursts();
  }

  /* --------------------------------------------------------------------------
     1. Cyberpunk / Holographic 3D Tilt with Specular Glare Reflection
     -------------------------------------------------------------------------- */
  function init3DCardTilt() {
    const selector = '.business-card, .welcome-highlight-card, .worker-photo-card, .deal-card-premium, .arena-welcome-card';

    // Event delegation on document to handle dynamically rendered cards
    document.addEventListener('mousemove', (e) => {
      const card = e.target.closest(selector);
      if (!card) return;

      // Don't tilt if inside modal or dialog
      if (card.closest('.app-dialog:not(.active)') || card.closest('.story-dialog')) return;

      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; // x pos within card
      const y = e.clientY - rect.top;  // y pos within card

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      // Calculate tilt angles (-10deg to +10deg)
      const rotateX = ((y - centerY) / centerY) * -9;
      const rotateY = ((x - centerX) / centerX) * 9;

      // Calculate glare coordinates (0% to 100%)
      const glareX = (x / rect.width) * 100;
      const glareY = (y / rect.height) * 100;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(10px) scale3d(1.02, 1.02, 1.02)`;
      card.style.setProperty('--glare-x', `${glareX.toFixed(1)}%`);
      card.style.setProperty('--glare-y', `${glareY.toFixed(1)}%`);
      card.classList.add('card-tilting');
    }, { passive: true });

    document.addEventListener('mouseout', (e) => {
      const card = e.target.closest(selector);
      if (!card) return;

      const related = e.relatedTarget;
      if (card.contains(related)) return; // Still inside card

      card.style.transform = '';
      card.classList.remove('card-tilting');
    }, { passive: true });
  }

  /* --------------------------------------------------------------------------
     2. Magnetic Elastic Button Snap (Pulls toward cursor)
     -------------------------------------------------------------------------- */
  function initMagneticButtons() {
    const magneticSelector = '.welcome-btn-lg, .dock-trigger-btn, .header-cta-arena, .omnibox-submit-btn, .radar-track-btn';

    document.addEventListener('mousemove', (e) => {
      const btn = e.target.closest(magneticSelector);
      if (!btn) return;

      const rect = btn.getBoundingClientRect();
      const x = e.clientX - (rect.left + rect.width / 2);
      const y = e.clientY - (rect.top + rect.height / 2);

      // Max magnetic translation 6px
      const pullX = Math.max(-6, Math.min(6, x * 0.25));
      const pullY = Math.max(-6, Math.min(6, y * 0.25));

      btn.style.transform = `translate3d(${pullX.toFixed(1)}px, ${pullY.toFixed(1)}px, 0) scale(1.04)`;
    }, { passive: true });

    document.addEventListener('mouseout', (e) => {
      const btn = e.target.closest(magneticSelector);
      if (!btn) return;

      const related = e.relatedTarget;
      if (btn.contains(related)) return;

      btn.style.transform = '';
    }, { passive: true });
  }

  /* --------------------------------------------------------------------------
     3. Cosmic Stardust Particle Sparkles on Button Click
     -------------------------------------------------------------------------- */
  function initClickSparkleBursts() {
    const triggerSelector = '.action-btn, button, .category-card, .quick-filter-toggle, .dock-trigger-btn';

    document.addEventListener('click', (e) => {
      const target = e.target.closest(triggerSelector);
      if (!target) return;

      createSparkleBurst(e.clientX, e.clientY);
    }, { passive: true });
  }

  function createSparkleBurst(originX, originY) {
    const count = 8;
    const colors = ['#ff6800', '#ffd700', '#ff007a', '#7928ca', '#00dfd8', '#ffffff'];

    for (let i = 0; i < count; i++) {
      const spark = document.createElement('span');
      spark.className = 'crazy-sparkle-particle';

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const distance = 25 + Math.random() * 35;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const size = 3 + Math.random() * 4;

      spark.style.cssText = `
        position: fixed;
        left: ${originX}px;
        top: ${originY}px;
        width: ${size}px;
        height: ${size}px;
        background: ${color};
        border-radius: 50%;
        box-shadow: 0 0 10px ${color}, 0 0 20px ${color};
        pointer-events: none;
        z-index: 999999;
        transform: translate(-50%, -50%) scale(1);
        transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.6s ease;
      `;

      document.body.appendChild(spark);

      // Trigger animation on next frame
      requestAnimationFrame(() => {
        spark.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0)`;
        spark.style.opacity = '0';
      });

      // Cleanup
      setTimeout(() => {
        if (spark.parentNode) spark.parentNode.removeChild(spark);
      }, 650);
    }
  }

  return {
    init,
    createSparkleBurst
  };
})();

// Auto-initialize when DOM ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.CrazyAnimations.init);
  } else {
    window.CrazyAnimations.init();
  }
}
