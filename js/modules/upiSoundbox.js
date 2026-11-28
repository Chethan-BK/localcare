/* ==========================================================================
   Local Care - Indian UPI Soundbox Audio Announcement Engine
   Authentic Paytm / PhonePe style dual-chime and multi-lingual voice readout
   Supports Hindi, Kannada, and English with animated Soundbox speaker HUD
   ========================================================================== */

window.UpiSoundbox = (function () {
  'use strict';

  let isEnabled = true;

  function init() {
    renderSoundboxShell();
  }

  function renderSoundboxShell() {
    if (document.getElementById('upiSoundboxHUD')) return;

    const hud = document.createElement('aside');
    hud.id = 'upiSoundboxHUD';
    hud.className = 'upi-soundbox-hud';
    hud.setAttribute('aria-live', 'polite');
    hud.style.display = 'none';

    hud.innerHTML = `
      <div class="soundbox-inner">
        <div class="soundbox-speaker-grille">
          <span class="soundbox-led active"></span>
          <span class="soundbox-icon">🔊</span>
          <div class="soundbox-waves">
            <span></span><span></span><span></span>
          </div>
        </div>
        <div class="soundbox-text-col">
          <div class="soundbox-badge">LOCALCARE PAY SOUNDBOX</div>
          <strong class="soundbox-announcement-text" id="soundboxText">₹499 Received Successfully</strong>
        </div>
        <button class="soundbox-close-btn" onclick="document.getElementById('upiSoundboxHUD').style.display='none'" title="Close">✕</button>
      </div>
    `;

    document.body.appendChild(hud);
  }

  function playDoubleChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      // First Ding (E5 - 659.25Hz)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(659.25, now);
      gain1.gain.setValueAtTime(0.2, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.3);

      // Second High Ding (B5 - 987.77Hz)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(987.77, now + 0.15);
      gain2.gain.setValueAtTime(0.25, now + 0.15);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.15);
      osc2.stop(now + 0.65);
    } catch (e) {}
  }

  function announce(amount = 499, sourceApp = 'UPI') {
    if (!isEnabled) return;

    playDoubleChime();

    const lang = (window.I18nEngine && window.I18nEngine.getCurrentLang) ? window.I18nEngine.getCurrentLang() : 'en';

    let textSpeech = `Received ${amount} rupees on LocalCare Pay!`;
    let textDisplay = `₹${amount} Received via ${sourceApp}`;
    let voiceLang = 'en-IN';

    if (lang === 'hi') {
      textSpeech = `लोकलकेयर पे पर ${amount} रुपये प्राप्त हुए!`;
      voiceLang = 'hi-IN';
    } else if (lang === 'kn') {
      textSpeech = `ಲೋಕಲ್ ಕೇರ್ ಪೇ ನಲ್ಲಿ ${amount} ರೂಪಾಯಿ ಸ್ವೀಕರಿಸಲಾಗಿದೆ!`;
      voiceLang = 'kn-IN';
    }

    // Show Soundbox HUD
    const hud = document.getElementById('upiSoundboxHUD');
    const label = document.getElementById('soundboxText');
    if (hud && label) {
      label.textContent = textDisplay;
      hud.style.display = 'block';
      hud.classList.add('soundbox-active');

      setTimeout(() => {
        if (hud) hud.style.display = 'none';
      }, 5000);
    }

    // Speak audio announcement after chime
    if ('speechSynthesis' in window) {
      setTimeout(() => {
        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(textSpeech);
          utterance.lang = voiceLang;
          utterance.rate = 1.0;
          utterance.pitch = 1.05;

          // Attempt to match language voice
          const voices = window.speechSynthesis.getVoices();
          const matchVoice = voices.find(v => v.lang.startsWith(voiceLang.slice(0, 2)));
          if (matchVoice) utterance.voice = matchVoice;

          window.speechSynthesis.speak(utterance);
        } catch (err) {}
      }, 350);
    }
  }

  return {
    init,
    announce,
    playDoubleChime
  };
})();

// Auto-initialize when DOM ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.UpiSoundbox.init);
  } else {
    window.UpiSoundbox.init();
  }
}
