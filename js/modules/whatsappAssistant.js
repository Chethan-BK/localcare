/* ==========================================================================
   LocalCare Infinity - WhatsApp Direct Pro Connect & Instant Quote Simulator
   Enables 1-click official WhatsApp messaging and an interactive in-app
   WhatsApp business chat simulator with auto-replies and instant quotes.
   ========================================================================== */

window.WhatsAppAssistant = (function () {
  'use strict';

  let activeBiz = null;
  let chatMessages = [];
  let isTyping = false;

  function init() {
    renderWhatsAppDialog();
  }

  function openChat(bizOrId) {
    let biz = bizOrId;
    if (typeof bizOrId === 'string' && window.LocalCare) {
      biz = window.LocalCare.getAllBusinesses().find(b => b.id === bizOrId);
    }
    if (!biz) {
      const all = window.LocalCare ? window.LocalCare.getAllBusinesses() : [];
      biz = all[0] || {
        id: 'default',
        name: 'Suresh Master Plumber & AC Care',
        phone: '+91 98451 98765',
        locality: 'Koramangala',
        city: 'Bengaluru',
        rating: 4.9,
        category: 'home'
      };
    }

    activeBiz = biz;
    resetChat(biz);

    const dialog = document.getElementById('whatsappChatDialog');
    if (dialog) {
      updateChatHeader(biz);
      dialog.showModal();
      if (window.SoundFX) window.SoundFX.playPop();
    }
  }

  function openDirectWhatsApp(biz, customMessage = '') {
    const phoneClean = (biz.phone || '9845198765').replace(/[^0-9]/g, '');
    const phoneWithCountry = phoneClean.length === 10 ? `91${phoneClean}` : phoneClean;
    const defaultText = customMessage || `Hi ${biz.name}, I found your verified listing on LocalCare Infinity in ${biz.locality || biz.city}. I need urgent assistance regarding your services. Please share your availability and best rates.`;
    const waUrl = `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(defaultText)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    if (window.LocalCare) {
      window.LocalCare.showToast(`Opening WhatsApp chat with ${biz.name}...`, 'success');
    }
  }

  function resetChat(biz) {
    const greeting = `Hello! Thank you for contacting *${biz.name}* via LocalCare Infinity. How can we assist you today? We provide verified doorstep service across ${biz.locality || biz.city}.`;
    chatMessages = [
      { sender: 'pro', text: greeting, time: formatTime(new Date()) }
    ];
    renderMessages();
  }

  function updateChatHeader(biz) {
    const nameEl = document.getElementById('waHeaderBizName');
    const locEl = document.getElementById('waHeaderBizLoc');
    const thumbEl = document.getElementById('waHeaderBizThumb');
    if (nameEl) nameEl.textContent = biz.name;
    if (locEl) locEl.textContent = `Online • ${biz.locality || biz.city} • Verified Pro`;
    if (thumbEl) thumbEl.src = biz.image || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=120&q=80';
  }

  function renderWhatsAppDialog() {
    if (document.getElementById('whatsappChatDialog')) return;

    const dialog = document.createElement('dialog');
    dialog.id = 'whatsappChatDialog';
    dialog.className = 'app-dialog whatsapp-chat-dialog';
    dialog.innerHTML = `
      <div class="dialog-content-wrapper wa-chat-wrapper">
        <!-- WhatsApp Header -->
        <div class="wa-chat-header">
          <div class="wa-header-left">
            <button class="wa-back-btn" onclick="document.getElementById('whatsappChatDialog').close()" title="Close chat">←</button>
            <div class="wa-avatar-box">
              <img id="waHeaderBizThumb" src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=120&q=80" alt="Biz" class="wa-avatar-img" />
              <span class="wa-online-dot"></span>
            </div>
            <div class="wa-header-meta">
              <div class="wa-title-row">
                <h4 id="waHeaderBizName">Professional Pro</h4>
                <span class="wa-verified-badge" title="LocalCare Verified Business">✓</span>
              </div>
              <small id="waHeaderBizLoc">Online • Bengaluru</small>
            </div>
          </div>
          <div class="wa-header-actions">
            <button class="wa-head-btn" onclick="window.WhatsAppAssistant.launchRealWhatsApp()" title="Open in Official WhatsApp Web/App">
              <span style="font-size: 1.1rem;">📲</span> Open App
            </button>
            <button class="dialog-close-btn wa-close" onclick="document.getElementById('whatsappChatDialog').close()">✕</button>
          </div>
        </div>

        <!-- WhatsApp Chat Body with Authentic Wallpaper -->
        <div class="wa-chat-body" id="waChatBody">
          <div class="wa-encryption-pill">
            🔒 Messages are end-to-end encrypted and backed by ₹10,000 LocalCare Shield.
          </div>
          <div class="wa-messages-container" id="waMessagesContainer"></div>
          <div class="wa-typing-indicator" id="waTypingIndicator" style="display: none;">
            <span></span><span></span><span></span>
            <small>Professional is typing quote...</small>
          </div>
        </div>

        <!-- Quick Question Prompts -->
        <div class="wa-quick-prompts-bar">
          <button class="wa-quick-pill" onclick="window.WhatsAppAssistant.sendPreset('⚡ Are you available for doorstep service today?')">⚡ Available today?</button>
          <button class="wa-quick-pill" onclick="window.WhatsAppAssistant.sendPreset('💰 What is your estimated pricing for this repair?')">💰 Estimated price?</button>
          <button class="wa-quick-pill" onclick="window.WhatsAppAssistant.sendPreset('📍 Can you visit my address right now?')">📍 Visit address now?</button>
          <button class="wa-quick-pill" onclick="window.WhatsAppAssistant.sendPreset('🧾 Please share an official GST invoice quotation.')">🧾 Share GST quote</button>
        </div>

        <!-- WhatsApp Input Footer -->
        <div class="wa-chat-footer">
          <button class="wa-attach-btn" title="Send Location" onclick="window.WhatsAppAssistant.shareLocation()">📍</button>
          <input type="text" id="waInputMessage" class="wa-input-field" placeholder="Type a message..." autocomplete="off" />
          <button class="wa-send-btn" id="waSendBtn" onclick="window.WhatsAppAssistant.handleSend()" title="Send">
            ➔
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(dialog);

    const input = dialog.querySelector('#waInputMessage');
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSend();
      }
    });
  }

  function renderMessages() {
    const container = document.getElementById('waMessagesContainer');
    if (!container) return;

    container.innerHTML = chatMessages.map(msg => `
      <div class="wa-bubble-row ${msg.sender === 'user' ? 'outgoing' : 'incoming'}">
        <div class="wa-bubble ${msg.sender === 'user' ? 'wa-user-bubble' : 'wa-pro-bubble'}">
          <div class="wa-msg-text">${escapeHtml(msg.text)}</div>
          <div class="wa-msg-meta">
            <span class="wa-msg-time">${msg.time}</span>
            ${msg.sender === 'user' ? '<span class="wa-double-tick">✓✓</span>' : ''}
          </div>
        </div>
      </div>
    `).join('');

    const body = document.getElementById('waChatBody');
    if (body) body.scrollTop = body.scrollHeight;
  }

  function handleSend() {
    const input = document.getElementById('waInputMessage');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    input.value = '';
    sendMessage(text, 'user');
    triggerProResponse(text);
  }

  function sendPreset(text) {
    sendMessage(text, 'user');
    triggerProResponse(text);
  }

  function sendMessage(text, sender = 'user') {
    chatMessages.push({
      sender,
      text,
      time: formatTime(new Date())
    });
    renderMessages();
    if (window.SoundFX) {
      if (sender === 'user') window.SoundFX.playClick();
      else window.SoundFX.playPop();
    }
  }

  function shareLocation() {
    const loc = window.LocalCare ? window.LocalCare.getCurrentCity() : 'Bengaluru';
    const text = `📍 Shared Doorstep Location: Koramangala 4th Block, ${loc} (560034)`;
    sendMessage(text, 'user');
    triggerProResponse('location');
  }

  function triggerProResponse(userText) {
    const indicator = document.getElementById('waTypingIndicator');
    if (indicator) indicator.style.display = 'flex';

    const tLower = userText.toLowerCase();
    let reply = `Yes, certainly! We have team technicians ready in ${activeBiz?.locality || activeBiz?.city || 'your area'}. Would you like us to dispatch immediately under LocalCare 15-Min Flash Dispatch?`;

    if (tLower.includes('price') || tLower.includes('cost') || tLower.includes('quote')) {
      reply = `Our standard inspection charge is ₹199 (adjusted against service bill). Genuine parts include 30-day warranty backed by ₹10,000 LocalCare Shield. We can give an exact estimate upon arrival!`;
    } else if (tLower.includes('location') || tLower.includes('visit') || tLower.includes('address')) {
      reply = `Got your location! Our nearest technician is 1.4 km away on bike with full tools. ETA is approximately 12-15 minutes.`;
    } else if (tLower.includes('gst') || tLower.includes('invoice')) {
      reply = `Yes, 100%! We provide GST invoice (GSTIN: 29AABCU9603R1ZM) with input tax credit eligibility and digital payment receipt via UPI.`;
    }

    setTimeout(() => {
      if (indicator) indicator.style.display = 'none';
      sendMessage(reply, 'pro');
    }, 1200);
  }

  function launchRealWhatsApp() {
    if (activeBiz) {
      openDirectWhatsApp(activeBiz);
    }
  }

  function formatTime(d) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*(.*?)\*/g, '<strong>$1</strong>');
  }

  return {
    init,
    openChat,
    openDirectWhatsApp,
    sendPreset,
    handleSend,
    shareLocation,
    launchRealWhatsApp
  };
})();

// Auto-initialize when script loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => window.WhatsAppAssistant?.init());
} else {
  window.WhatsAppAssistant?.init();
}
