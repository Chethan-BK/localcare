/* ==========================================================================
   Local Care Infinity - Verified Pro Work Stories Reel Module
   Instagram-style interactive before & after transformation social proof
   ========================================================================== */

window.ProStories = (function () {
  'use strict';

  const STORIES = [
    {
      id: 'story_ac',
      tag: 'AC Power Jet Wash',
      icon: '❄️',
      title: 'AC Coil Foam Wash & Sludge Extraction',
      bizId: 'biz_ac_1',
      bizName: 'CoolBreeze Air Conditioners',
      city: 'Mangaluru / Bengaluru',
      rating: 4.9,
      reviews: 840,
      pricePaid: '₹499',
      customerName: 'Siddharth Kamath',
      customerLocality: 'Kadri, Mangaluru',
      quote: 'Saved me ₹12,000 on a replacement compressor. Chills room down to 16°C in under 5 minutes!',
      beforeImg: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
      afterImg: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80',
      beforeLabel: 'BEFORE: Heavy dust & black mold choking condenser',
      afterLabel: 'AFTER: Power-jetted pure silver alloy coil',
      serviceId: 'ac_deep_clean'
    },
    {
      id: 'story_car',
      tag: '9H Ceramic Coating',
      icon: '🚗',
      title: 'Full Paint Correction & Hydrophobic Shield',
      bizId: 'biz_auto_1',
      bizName: 'AutoGlow Premium Car Spa',
      city: 'Bengaluru',
      rating: 4.9,
      reviews: 1120,
      pricePaid: '₹3,499',
      customerName: 'Ananya Rao',
      customerLocality: 'Indiranagar, Bengaluru',
      quote: 'Looks better than showroom delivery. Water sheets off like magic in heavy monsoon downpours!',
      beforeImg: 'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=800&q=80',
      afterImg: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80',
      beforeLabel: 'BEFORE: Swirl marks & oxidized dull lacquer',
      afterLabel: 'AFTER: Deep mirror reflection 9H ceramic gloss',
      serviceId: 'car_ceramic'
    },
    {
      id: 'story_sofa',
      tag: 'Sofa UV Extraction',
      icon: '🛋️',
      title: '5-Seater Sectional Velvet Steam Revival',
      bizId: 'biz_clean_1',
      bizName: 'CleanHaven Home Services',
      city: 'Mangaluru',
      rating: 4.8,
      reviews: 620,
      pricePaid: '₹899',
      customerName: 'Dr. Vikrant Mehta',
      customerLocality: 'Bejai, Mangaluru',
      quote: 'Stubborn coffee and pet stains from 2 years ago completely vanished. Smells incredibly fresh!',
      beforeImg: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80',
      afterImg: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=800&q=80',
      beforeLabel: 'BEFORE: Mite-infested stained fabric',
      afterLabel: 'AFTER: 140°C sanitized spot-free velvet',
      serviceId: 'sofa_shampoo'
    },
    {
      id: 'story_elec',
      tag: 'Emergency Rewiring',
      icon: '⚡',
      title: 'Scorched 32A MCB Distribution Box Upgrade',
      bizId: 'biz_elec_1',
      bizName: 'SparkVolt Certified Electricals',
      city: 'Udupi / Mangaluru',
      rating: 5.0,
      reviews: 950,
      pricePaid: '₹349',
      customerName: 'Pooja Shenoy',
      customerLocality: 'Kankanady, Mangaluru',
      quote: 'Technician arrived in 18 minutes on a Sunday night. Prevented a major electrical fire risk!',
      beforeImg: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=800&q=80',
      afterImg: 'https://images.unsplash.com/photo-1544717302-de2939b7ef71?auto=format&fit=crop&w=800&q=80',
      beforeLabel: 'BEFORE: Melted neutral wire causing floor blackout',
      afterLabel: 'AFTER: Heavy-duty ISI Schneider MCB distribution',
      serviceId: 'elec_mcb'
    },
    {
      id: 'story_dental',
      tag: 'Painless Root Canal',
      icon: '🩺',
      title: 'Single-Sitting Rotary RCT & Zirconia Crown',
      bizId: 'biz_doc_1',
      bizName: 'SmileCraft Dental Studio',
      city: 'Bengaluru / Mangaluru',
      rating: 4.9,
      reviews: 1430,
      pricePaid: '₹2,999',
      customerName: 'Rohan Deshmukh',
      customerLocality: 'HSR Layout, Bengaluru',
      quote: 'Zero pain from start to finish. Precision computer-scanned crown fits naturally!',
      beforeImg: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=800&q=80',
      afterImg: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=800&q=80',
      beforeLabel: 'BEFORE: Acute nerve decay & unbearable ache',
      afterLabel: 'AFTER: Diamond-polished seamless Zirconia crown',
      serviceId: 'dental_rct'
    },
    {
      id: 'story_salon',
      tag: 'Bridal Makeover',
      icon: '💅',
      title: 'Organic Bridal Mehendi & Crystal Hair Spa',
      bizId: 'biz_salon_1',
      bizName: 'GlamourGlow Unisex Salon',
      city: 'Mangaluru',
      rating: 4.8,
      reviews: 580,
      pricePaid: '₹1,499',
      customerName: 'Divya Nayak',
      customerLocality: 'Hampankatta, Mangaluru',
      quote: 'Felt like a celebrity! The deep red Rajasthani stain and frizz-free hair stayed perfect for a week.',
      beforeImg: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80',
      afterImg: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
      beforeLabel: 'BEFORE: Frizzy monsoon weather damage',
      afterLabel: 'AFTER: Ultra-glossy keratin therapy & dark bridal art',
      serviceId: 'salon_spa'
    }
  ];

  let currentStoryIdx = 0;
  let storyTimer = null;
  let isViewingAfter = true;
  let progressStartTime = 0;
  const STORY_DURATION_MS = 5500;

  function init() {
    renderTray();
    renderModalTemplate();
  }

  function renderTray() {
    const tray = document.getElementById('proStoriesTray');
    if (!tray) return;

    tray.innerHTML = STORIES.map((s, idx) => `
      <div class="story-circle-card" onclick="window.ProStories.openStory(${idx})" title="View ${s.tag} Transformation">
        <div class="story-ring-wrapper">
          <div class="story-avatar-holder">
            <img src="${s.afterImg}" alt="${s.title}" loading="lazy" class="story-avatar-img" />
            <span class="story-badge-icon">${s.icon}</span>
          </div>
        </div>
        <span class="story-title-label">${s.tag}</span>
        <small class="story-sub-label">★ ${s.rating} Verified</small>
      </div>
    `).join('');
  }

  function renderModalTemplate() {
    if (document.getElementById('proStoriesModal')) return;

    const modal = document.createElement('dialog');
    modal.id = 'proStoriesModal';
    modal.className = 'app-dialog pro-stories-dialog';
    modal.setAttribute('aria-label', 'Verified Pro Work Stories');
    modal.innerHTML = `
      <div class="stories-viewer-shell" id="storiesViewerShell">
        <!-- Top Story Progress Bar Array -->
        <div class="stories-progress-bar-array" id="storiesProgressBars">
          ${STORIES.map((_, i) => `
            <div class="story-progress-track">
              <div class="story-progress-fill" id="storyProgressFill_${i}"></div>
            </div>
          `).join('')}
        </div>

        <!-- Story Header Bar -->
        <div class="story-header-bar">
          <div class="story-pro-meta">
            <span class="story-header-icon" id="storyHeaderIcon">❄️</span>
            <div>
              <div class="story-pro-name" id="storyProName">CoolBreeze Air Conditioners</div>
              <small class="story-pro-city" id="storyProCity">Kadri, Mangaluru • Verified Partner</small>
            </div>
          </div>
          <button class="story-close-btn" onclick="window.ProStories.closeStory()" title="Close story">✕</button>
        </div>

        <!-- Story Main Visual Canvas -->
        <div class="story-media-stage" id="storyMediaStage">
          <img src="" alt="Transformation" class="story-main-img" id="storyMainImg" />
          
          <!-- Before / After Comparative Toggle Pill -->
          <div class="story-toggle-pill" id="storyTogglePill" onclick="window.ProStories.toggleBeforeAfter(event)">
            <button class="pill-btn" id="storyBtnBefore">Before</button>
            <button class="pill-btn active" id="storyBtnAfter">After</button>
          </div>

          <div class="story-stage-overlay">
            <span class="stage-label" id="storyStageLabel">AFTER: Power-jetted pure silver alloy coil</span>
          </div>

          <!-- Invisible Left/Right Tap zones for mobile/desktop skipping -->
          <div class="story-tap-zone left-zone" onclick="window.ProStories.prevStory()" title="Previous story"></div>
          <div class="story-tap-zone right-zone" onclick="window.ProStories.nextStory()" title="Next story"></div>
        </div>

        <!-- Story Bottom Customer Quote & Action Dock -->
        <div class="story-bottom-dock">
          <div class="story-quote-card">
            <div class="story-stars">★★★★★ <span style="font-size:0.75rem; color:#f59e0b; font-weight:800;">VERIFIED SERVICE</span></div>
            <p class="story-quote-text" id="storyQuoteText">"Saved me ₹12,000 on a replacement compressor."</p>
            <div class="story-quote-author">
              <strong id="storyAuthorName">Siddharth Kamath</strong> • <span id="storyPricePaid">Paid: ₹499</span>
            </div>
          </div>

          <div class="story-action-row">
            <button class="action-btn action-btn-primary story-book-btn" id="storyBookBtn" onclick="window.ProStories.bookCurrentPro()">
              <span>⚡</span> Book This Exact Service Now
            </button>
            <button class="action-btn action-btn-outline story-wa-btn" id="storyWaBtn" onclick="window.ProStories.whatsAppCurrentPro()">
              <span>💬</span> WhatsApp Pro
            </button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeStory();
    });
  }

  function openStory(idx = 0) {
    currentStoryIdx = idx;
    isViewingAfter = true;
    const modal = document.getElementById('proStoriesModal');
    if (!modal) return;

    modal.showModal();
    renderCurrentStory();
    startProgressTimer();

    if (window.UserHistory && typeof window.UserHistory.recordActivity === 'function') {
      const s = STORIES[idx];
      window.UserHistory.recordActivity('view', `Viewed verified work story: ${s.title}`, { storyId: s.id, pro: s.bizName });
    }
  }

  function renderCurrentStory() {
    const s = STORIES[currentStoryIdx];
    if (!s) return;

    const img = document.getElementById('storyMainImg');
    const label = document.getElementById('storyStageLabel');
    const icon = document.getElementById('storyHeaderIcon');
    const proName = document.getElementById('storyProName');
    const proCity = document.getElementById('storyProCity');
    const quoteText = document.getElementById('storyQuoteText');
    const authorName = document.getElementById('storyAuthorName');
    const pricePaid = document.getElementById('storyPricePaid');
    const btnBefore = document.getElementById('storyBtnBefore');
    const btnAfter = document.getElementById('storyBtnAfter');

    if (img) img.src = isViewingAfter ? s.afterImg : s.beforeImg;
    if (label) label.textContent = isViewingAfter ? s.afterLabel : s.beforeLabel;
    if (icon) icon.textContent = s.icon;
    if (proName) proName.textContent = s.bizName;
    if (proCity) proCity.textContent = `${s.customerLocality} • Police & GST Verified`;
    if (quoteText) quoteText.textContent = `"${s.quote}"`;
    if (authorName) authorName.textContent = s.customerName;
    if (pricePaid) pricePaid.textContent = `Paid: ${s.pricePaid}`;

    if (btnBefore) btnBefore.classList.toggle('active', !isViewingAfter);
    if (btnAfter) btnAfter.classList.toggle('active', isViewingAfter);

    // Update progress bars
    STORIES.forEach((_, i) => {
      const fill = document.getElementById(`storyProgressFill_${i}`);
      if (!fill) return;
      if (i < currentStoryIdx) {
        fill.style.width = '100%';
      } else if (i === currentStoryIdx) {
        fill.style.width = '0%';
      } else {
        fill.style.width = '0%';
      }
    });
  }

  function toggleBeforeAfter(e) {
    if (e && e.stopPropagation) e.stopPropagation();
    isViewingAfter = !isViewingAfter;
    renderCurrentStory();
    if (window.SoundFX && typeof window.SoundFX.playClick === 'function') {
      try { window.SoundFX.playClick(); } catch (err) {}
    }
  }

  function startProgressTimer() {
    clearTimeout(storyTimer);
    const fill = document.getElementById(`storyProgressFill_${currentStoryIdx}`);
    if (fill) {
      fill.style.transition = 'none';
      fill.style.width = '0%';
      setTimeout(() => {
        fill.style.transition = `width ${STORY_DURATION_MS}ms linear`;
        fill.style.width = '100%';
      }, 30);
    }

    storyTimer = setTimeout(() => {
      nextStory();
    }, STORY_DURATION_MS);
  }

  function nextStory() {
    if (currentStoryIdx < STORIES.length - 1) {
      currentStoryIdx++;
      isViewingAfter = true;
      renderCurrentStory();
      startProgressTimer();
    } else {
      closeStory();
    }
  }

  function prevStory() {
    if (currentStoryIdx > 0) {
      currentStoryIdx--;
      isViewingAfter = true;
      renderCurrentStory();
      startProgressTimer();
    }
  }

  function closeStory() {
    clearTimeout(storyTimer);
    const modal = document.getElementById('proStoriesModal');
    if (modal) modal.close();
  }

  function bookCurrentPro() {
    const s = STORIES[currentStoryIdx];
    closeStory();
    const all = window.LocalCare ? window.LocalCare.getAllBusinesses() : (window.INITIAL_BUSINESSES || []);
    const b = all.find(x => x.id === s.bizId) || all[0];
    if (b && window.BookingEngine) {
      window.BookingEngine.openBookingModal(b);
    } else if (window.LocalCare && typeof window.LocalCare.showView === 'function') {
      window.LocalCare.showView('explore');
    }
  }

  function whatsAppCurrentPro() {
    const s = STORIES[currentStoryIdx];
    const text = encodeURIComponent(`Hi ${s.bizName}, I saw your verified ${s.tag} transformation story on LocalCare. I would like to book a similar service.`);
    window.open(`https://wa.me/919845012345?text=${text}`, '_blank');
    if (window.LocalCare && typeof window.LocalCare.showToast === 'function') {
      window.LocalCare.showToast(`Connecting with ${s.bizName} on WhatsApp...`, 'info');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return {
    init,
    openStory,
    closeStory,
    nextStory,
    prevStory,
    toggleBeforeAfter,
    bookCurrentPro,
    whatsAppCurrentPro,
    storiesCount: STORIES.length
  };
})();
