/* ==========================================================================
   Local Care - Voice Search & Live Siri/Gemini Fluid Waveform Visualizer
   Web Speech API integration with multi-layer glowing fluid audio frequencies
   ========================================================================== */

window.VoiceSearch = (function () {
  'use strict';

  let recognition = null;
  let isListening = false;
  let isSpeaking = false;
  let waveAnimId = null;
  let wavePhase = 0;
  let waveCanvas = null;
  let waveCtx = null;

  let currentLang = 'en-IN';

  const LANG_CONFIG = {
    'en-IN': { name: 'English', hint: 'Say something like: <em>"AC repair available today"</em> or <em>"Dentist in Kadri"</em>' },
    'kn-IN': { name: 'ಕನ್ನಡ', hint: 'ಹೇಳಿ: <em>"ಹತ್ತಿರದ ಪ್ಲಂಬರ್ ಬೇಕು"</em> ಅಥವಾ <em>"ಎಸಿ ರಿಪೇರಿ ಮಾಡಬೇಕು"</em>' },
    'hi-IN': { name: 'हिंदी', hint: 'बोलिए: <em>"नजदीकी डॉक्टर दिखाओ"</em> या <em>"एसी सर्विसिंग बुक करो"</em>' },
    'ta-IN': { name: 'தமிழ்', hint: 'பேசவும்: <em>"அருகிலுள்ள பிளம்பர்"</em> அல்லது <em>"மருத்துவர் முன்பதிவு"</em>' },
    'te-IN': { name: 'తెలుగు', hint: 'చెప్పండి: <em>"దగ్గరలోని ప్లంబర్"</em> లేదా <em>"ఏసీ రిపేర్ కావాలి"</em>' }
  };

  function init() {
    renderVoiceModal();
    setupRecognition();
  }

  function renderVoiceModal() {
    if (document.getElementById('voiceModalDialog')) return;

    const dialog = document.createElement('dialog');
    dialog.id = 'voiceModalDialog';
    dialog.className = 'app-dialog voice-dialog';
    dialog.innerHTML = `
      <div class="dialog-content-wrapper voice-modal-content">
        <button class="dialog-close-btn" onclick="window.VoiceSearch.closeVoiceModal()">✕</button>
        
        <div class="voice-modal-inner">
          <!-- Multi-Lingual Language Selector Pills -->
          <div class="voice-lang-pill-strip" id="voiceLangPillStrip">
            <button type="button" class="voice-lang-btn active" data-lang="en-IN" onclick="window.VoiceSearch.setLanguage('en-IN')">🇮🇳 English</button>
            <button type="button" class="voice-lang-btn" data-lang="kn-IN" onclick="window.VoiceSearch.setLanguage('kn-IN')">🟡 ಕನ್ನಡ</button>
            <button type="button" class="voice-lang-btn" data-lang="hi-IN" onclick="window.VoiceSearch.setLanguage('hi-IN')">🟠 हिंदी</button>
            <button type="button" class="voice-lang-btn" data-lang="ta-IN" onclick="window.VoiceSearch.setLanguage('ta-IN')">🔴 தமிழ்</button>
            <button type="button" class="voice-lang-btn" data-lang="te-IN" onclick="window.VoiceSearch.setLanguage('te-IN')">🔵 తెలుగు</button>
          </div>

          <!-- Siri / Gemini Live Style Fluid Waveform Canvas -->
          <div class="voice-wave-canvas-wrapper">
            <canvas id="voiceWaveCanvas" class="voice-wave-canvas" width="420" height="110"></canvas>
          </div>

          <div class="voice-mic-icon-circle" id="voiceMicCircle">
            <span class="mic-glyph">🎤</span>
            <span class="mic-pulse-ring"></span>
          </div>

          <h3 class="voice-modal-title" id="voiceStatusTitle">Listening...</h3>
          <p class="voice-modal-hint" id="voiceStatusHint">Say something like <em>"AC repair available today"</em> or <em>"Dentist in Kadri"</em></p>

          <div class="voice-transcript-preview" id="voiceTranscriptPreview"></div>

          <div class="voice-fallback-options" id="voiceFallbackOptions" style="display: none; margin-top: 1rem;">
            <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 0.5rem;">Microphone not accessible. Try quick voice presets:</p>
            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: center;">
              <button class="quick-tag-chip" onclick="window.VoiceSearch.simulateInput('AC repair available today')">"AC repair available today"</button>
              <button class="quick-tag-chip" onclick="window.VoiceSearch.simulateInput('Dermatologist near Valachil')">"Dermatologist near Valachil"</button>
              <button class="quick-tag-chip" onclick="window.VoiceSearch.simulateInput('Emergency ambulance now')">"Emergency ambulance now"</button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(dialog);
  }

  function setLanguage(langCode) {
    currentLang = langCode;
    if (recognition) recognition.lang = langCode;

    document.querySelectorAll('.voice-lang-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === langCode);
    });

    const hintEl = document.getElementById('voiceStatusHint');
    if (hintEl && LANG_CONFIG[langCode]) {
      hintEl.innerHTML = LANG_CONFIG[langCode].hint;
    }

    if (window.SoundFX) window.SoundFX.playPop();
  }

  /* --------------------------------------------------------------------------
     Siri / Gemini Live Style Fluid Audio Waveform Animation
     -------------------------------------------------------------------------- */
  function startWaveform() {
    waveCanvas = document.getElementById('voiceWaveCanvas');
    if (!waveCanvas) return;
    waveCtx = waveCanvas.getContext('2d');
    cancelAnimationFrame(waveAnimId);
    animateWave();
  }

  function animateWave() {
    if (!waveCtx || (!isListening && !isSpeaking)) {
      if (waveCtx && waveCanvas) waveCtx.clearRect(0, 0, waveCanvas.width, waveCanvas.height);
      return;
    }

    const w = waveCanvas.width;
    const h = waveCanvas.height;
    waveCtx.clearRect(0, 0, w, h);
    wavePhase += 0.07;

    const layers = [
      { color: 'rgba(255, 104, 0, 0.85)', amp: 28, freq: 0.024, speed: 1.0, width: 3.5 },
      { color: 'rgba(236, 72, 153, 0.75)', amp: 22, freq: 0.034, speed: 1.3, width: 3.0 },
      { color: 'rgba(99, 102, 241, 0.75)', amp: 17, freq: 0.044, speed: 1.7, width: 2.5 },
      { color: 'rgba(0, 223, 216, 0.85)', amp: 14, freq: 0.054, speed: 2.1, width: 2.0 }
    ];

    layers.forEach(l => {
      waveCtx.beginPath();
      waveCtx.strokeStyle = l.color;
      waveCtx.lineWidth = l.width;
      waveCtx.shadowColor = l.color;
      waveCtx.shadowBlur = 14;

      for (let x = 0; x < w; x++) {
        // Bell curve envelope so the wave tapers to center line at both edges
        const envelope = Math.sin((x / w) * Math.PI);
        const y = h / 2 + Math.sin(x * l.freq + wavePhase * l.speed) * l.amp * envelope;
        if (x === 0) waveCtx.moveTo(x, y);
        else waveCtx.lineTo(x, y);
      }
      waveCtx.stroke();
    });

    waveAnimId = requestAnimationFrame(animateWave);
  }

  function stopWaveform() {
    cancelAnimationFrame(waveAnimId);
    if (waveCtx && waveCanvas) {
      waveCtx.clearRect(0, 0, waveCanvas.width, waveCanvas.height);
    }
  }

  function setupRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-IN'; // Indian English

      recognition.onstart = () => {
        isListening = true;
        const status = document.getElementById('voiceStatusTitle');
        if (status) status.textContent = 'Listening to your voice...';
        document.getElementById('voiceMicCircle')?.classList.add('recording');
        document.getElementById('voiceFallbackOptions').style.display = 'none';
        startWaveform();
      };

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(r => r[0].transcript)
          .join('');
        
        const preview = document.getElementById('voiceTranscriptPreview');
        if (preview) preview.textContent = `"${transcript}"`;

        if (event.results[0].isFinal) {
          handleRecognizedSpeech(transcript);
        }
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        isListening = false;
        stopWaveform();
        const status = document.getElementById('voiceStatusTitle');
        if (status) status.textContent = 'Could not hear audio';
        document.getElementById('voiceMicCircle')?.classList.remove('recording');
        document.getElementById('voiceFallbackOptions').style.display = 'block';
      };

      recognition.onend = () => {
        isListening = false;
        stopWaveform();
        document.getElementById('voiceMicCircle')?.classList.remove('recording');
      };
    }
  }

  function startListening() {
    const dialog = document.getElementById('voiceModalDialog');
    if (!dialog) return;

    document.getElementById('voiceTranscriptPreview').textContent = '';
    document.getElementById('voiceFallbackOptions').style.display = 'none';
    dialog.showModal();

    if (recognition) {
      try {
        recognition.start();
      } catch (err) {
        document.getElementById('voiceFallbackOptions').style.display = 'block';
      }
    } else {
      document.getElementById('voiceStatusTitle').textContent = 'Voice Search Fallback';
      document.getElementById('voiceStatusHint').textContent = 'Browser speech recognition unavailable. Choose a quick query below:';
      document.getElementById('voiceFallbackOptions').style.display = 'block';
    }
  }

  function closeVoiceModal() {
    stopWaveform();
    if (recognition && isListening) {
      try { recognition.stop(); } catch (e) {}
    }
    const dialog = document.getElementById('voiceModalDialog');
    if (dialog) dialog.close();
  }

  function handleRecognizedSpeech(transcript) {
    stopWaveform();
    setTimeout(() => {
      closeVoiceModal();
      const omnibox = document.getElementById('omniboxInput');
      if (omnibox) {
        omnibox.value = transcript;
        if (window.LocalCare && window.LocalCare.executeSearch) {
          window.LocalCare.executeSearch(transcript);
        }
        if (window.LocalCare && window.LocalCare.showToast) {
          window.LocalCare.showToast(`🎤 Recognized: "${transcript}"`, 'info');
        }
      }
    }, 700);
  }

  function simulateInput(text) {
    handleRecognizedSpeech(text);
  }

  /* ==========================================================================
     Voice Concierge Speech Synthesis (Text-to-Speech)
     ========================================================================== */
  function speak(text, customLang = null) {
    if (!('speechSynthesis' in window)) {
      if (window.LocalCare && typeof window.LocalCare.showToast === 'function') {
        window.LocalCare.showToast('Audio narration not supported on this browser', 'info');
      }
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      isSpeaking = false;
      stopWaveform();
      if (window.LocalCare && typeof window.LocalCare.showToast === 'function') {
        window.LocalCare.showToast('🔇 Narration paused', 'info');
      }
      return;
    }

    window.speechSynthesis.cancel();
    if (!text) return;

    const targetLang = customLang || (window.I18nEngine && window.I18nEngine.getLangCode ? window.I18nEngine.getLangCode() : 'en-IN');
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.lang = targetLang;

    const voices = window.speechSynthesis.getVoices();
    const inVoice = voices.find(v => v.lang.startsWith(targetLang.slice(0, 2)));
    if (inVoice) utterance.voice = inVoice;

    isSpeaking = true;
    startWaveform();

    utterance.onend = () => {
      isSpeaking = false;
      stopWaveform();
    };
    utterance.onerror = () => {
      isSpeaking = false;
      stopWaveform();
    };

    window.speechSynthesis.speak(utterance);

    if (window.LocalCare && typeof window.LocalCare.showToast === 'function') {
      window.LocalCare.showToast('🔊 Speaking overview...', 'info');
    }
  }

  function stopSpeaking() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      isSpeaking = false;
      stopWaveform();
    }
  }

  return {
    init,
    startListening,
    closeVoiceModal,
    simulateInput,
    setLanguage,
    speak,
    stopSpeaking,
    isSpeaking: () => isSpeaking
  };
})();
