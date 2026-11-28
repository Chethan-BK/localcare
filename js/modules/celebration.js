/* ==========================================================================
   Local Care - Procedural Celebration & Confetti Engine
   Zero-dependency, high-performance HTML5 Canvas physics confetti & WebAudio chimes
   Triggers on UPI payment success, booking confirmations, and CareRewards wheel wins
   ========================================================================== */

window.CelebrationEngine = (function () {
  'use strict';

  let canvas = null;
  let ctx = null;
  let particles = [];
  let animId = null;

  const COLORS = [
    '#ff6800', '#22c55e', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#ffd700'
  ];

  function getCanvas() {
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'celebrationCanvas';
      canvas.style.position = 'fixed';
      canvas.style.top = '0';
      canvas.style.left = '0';
      canvas.style.width = '100vw';
      canvas.style.height = '100vh';
      canvas.style.pointerEvents = 'none';
      canvas.style.zIndex = '999999';
      document.body.appendChild(canvas);
      ctx = canvas.getContext('2d');
      resize();
      window.addEventListener('resize', resize);
    }
    return { canvas, ctx };
  }

  function resize() {
    if (canvas) {
      canvas.width = window.innerWidth * (window.devicePixelRatio || 1);
      canvas.height = window.innerHeight * (window.devicePixelRatio || 1);
      if (ctx) ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
    }
  }

  function createParticles(count = 140) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const items = [];

    for (let i = 0; i < count; i++) {
      items.push({
        x: w * 0.5 + (Math.random() - 0.5) * 200,
        y: h * 0.4 + (Math.random() - 0.5) * 100,
        vx: (Math.random() - 0.5) * 18,
        vy: -Math.random() * 15 - 5,
        size: Math.random() * 9 + 4,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 12,
        opacity: 1,
        shape: Math.random() > 0.4 ? 'rect' : 'circle',
        wobble: Math.random() * 10,
        wobbleSpeed: 0.1 + Math.random() * 0.1
      });
    }
    return items;
  }

  function update() {
    if (!ctx) return;
    const w = window.innerWidth;
    const h = window.innerHeight;

    ctx.clearRect(0, 0, w, h);

    particles.forEach((p, idx) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.4; // gravity
      p.vx *= 0.985; // drag
      p.rotation += p.rotSpeed;
      p.wobble += p.wobbleSpeed;
      p.opacity -= 0.0075;

      if (p.opacity <= 0 || p.y > h + 50) {
        particles.splice(idx, 1);
        return;
      }

      ctx.save();
      ctx.translate(p.x + Math.sin(p.wobble) * 4, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.fillStyle = p.color;

      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });

    if (particles.length > 0) {
      animId = requestAnimationFrame(update);
    } else {
      cancelAnimationFrame(animId);
      animId = null;
      if (canvas && canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
        canvas = null;
        ctx = null;
      }
    }
  }

  function confetti(count = 140) {
    getCanvas();
    const newItems = createParticles(count);
    particles.push(...newItems);
    if (!animId) {
      animId = requestAnimationFrame(update);
    }
  }

  function playCashChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [659.25, 830.61, 987.77, 1318.51]; // E5, G#5, B5, E6
      const now = ctx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + idx * 0.07;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.15, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.38);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        osc.stop(start + 0.4);
      });
    } catch (e) {}
  }

  function celebrate(message = 'Success! 🎉') {
    confetti(150);
    playCashChime();
    if (window.SoundFX && window.SoundFX.playSuccess) {
      window.SoundFX.playSuccess();
    }
    if (message && window.LocalCare && window.LocalCare.showToast) {
      window.LocalCare.showToast(message, 'success');
    }
  }

  return {
    confetti,
    playCashChime,
    celebrate
  };
})();
