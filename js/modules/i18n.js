/* ==========================================================================
   Local Care - Multi-Language Localization Engine (i18n)
   Instant real-time switching between English, ಕನ್ನಡ (Kannada), and हिंदी (Hindi)
   Includes localized headings, taglines, navigation, voice synthesis, and greetings
   ========================================================================== */

window.I18nEngine = (function () {
  'use strict';

  const STORAGE_KEY = 'localcare_lang';
  let currentLang = localStorage.getItem(STORAGE_KEY) || 'en';

  const DICTIONARY = {
    en: {
      langCode: 'en-IN',
      welcomeTitle: 'Welcome to <span class="gradient-text">LocalCare</span>',
      welcomeTagline: 'Discover Local. Connect Better.',
      welcomeDesc: 'Your all-in-one hyperlocal gateway connecting you directly with police & GST verified doctors, AC technicians, plumbers, restaurants, salons, and 24/7 emergency responders across 28 Indian States & 8 Union Territories.',
      getStarted: 'Get Started →',
      login: 'Login',
      signUp: 'Sign Up',
      home: 'Home',
      explore: 'Explore',
      dashboard: 'Dashboard',
      bookings: 'My Bookings',
      history: 'My History',
      favourites: 'Favourites',
      profile: 'My Profile',
      logout: 'Logout',
      searchPlaceholder: "Search AC repair, doctors, plumbers, salons (e.g. 'Dental Kadri', 'AC Valachil')...",
      allIndia: 'All India',
      city: 'City',
      myGps: 'My GPS',
      liveRadar: 'Live Radar',
      liveArena: 'Live Arena',
      listenAudio: 'Listen',
      callNow: 'Call Now',
      bookSlot: 'Book Slot',
      bestDeal: 'Best Deal',
      greetingVoice: 'Welcome to LocalCare! Discover verified local professionals near you.'
    },
    kn: {
      langCode: 'kn-IN',
      welcomeTitle: '<span class="gradient-text">ಲೋಕಲ್ ಕೇರ್</span> ಗೆ ಸುಸ್ವಾಗತ',
      welcomeTagline: 'ಸ್ಥಳೀಯ ಸೇವೆಗಳು. ಉತ್ತಮ ಸಂಪರ್ಕ.',
      welcomeDesc: '28 ಭಾರತೀಯ ರಾಜ್ಯಗಳು ಮತ್ತು 8 ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶಗಳಲ್ಲಿ ಪೋಲಿಸ್ ಮತ್ತು ಜಿಎಸ್ಟಿ ಪರಿಶೀಲಿತ ವೈದ್ಯರು, ಎಸಿ ತಂತ್ರಜ್ಞರು, ಪ್ಲಂಬರ್‌ಗಳು ಮತ್ತು ತುರ್ತು ಪ್ರತಿಕ್ರಿಯೆಗಾರರನ್ನು ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸಿ.',
      getStarted: 'ಪ್ರಾರಂಭಿಸಿ →',
      login: 'ಲಾಗಿನ್',
      signUp: 'ಖಾತೆ ತೆರೆಯಿರಿ',
      home: 'ಮುಖಪುಟ',
      explore: 'ಅನ್ವೇಷಿಸಿ',
      dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
      bookings: 'ನನ್ನ ಬುಕಿಂಗ್ಸ್',
      history: 'ಇತಿಹಾಸ',
      favourites: 'ಮೆಚ್ಚಿನವುಗಳು',
      profile: 'ನನ್ನ ಪ್ರೊಫೈಲ್',
      logout: 'ಲಾಗ್ ಔಟ್',
      searchPlaceholder: "ಹುಡುಕಿ: ಎಸಿ ದುರಸ್ತಿ, ವೈದ್ಯರು, ಪ್ಲಂಬರ್, ಸಲೂನ್ ('ಕದ್ರಿ ಡೆಂಟಲ್', 'ವಲಚಿಲ್ ಎಸಿ')...",
      allIndia: 'ಇಡೀ ಭಾರತ',
      city: 'ನಗರ',
      myGps: 'ನನ್ನ ಜಿಪಿಎಸ್',
      liveRadar: 'ಲೈವ್ ರೇಡಾರ್',
      liveArena: 'ಲೈವ್ ಹರಾಜು',
      listenAudio: 'ಕೇಳಿ',
      callNow: 'ಕರೆ ಮಾಡಿ',
      bookSlot: 'ಬುಕ್ ಮಾಡಿ',
      bestDeal: 'ಉತ್ತಮ ಆಫರ್',
      greetingVoice: 'ಲೋಕಲ್ ಕೇರ್ ಗೆ ಸುಸ್ವಾಗತ! ನಿಮಗೆ ಯಾವ ಸ್ಥಳೀಯ ಸೇವೆ ಬೇಕು?'
    },
    hi: {
      langCode: 'hi-IN',
      welcomeTitle: '<span class="gradient-text">लोकलकेयर</span> में आपका स्वागत है',
      welcomeTagline: 'स्थानीय खोजें. बेहतर जुड़ें.',
      welcomeDesc: '28 भारतीय राज्यों और 8 केंद्र शासित प्रदेशों में पुलिस और जीएसटी सत्यापित डॉक्टरों, एसी तकनीशियनों, प्लंबरों, सैलून और आपातकालीन सहायकों से सीधे जुड़ें।',
      getStarted: 'शुरू करें →',
      login: 'लॉग इन',
      signUp: 'साइन अप करें',
      home: 'होम',
      explore: 'एक्सप्लोर',
      dashboard: 'डैशबोर्ड',
      bookings: 'मेरी बुकिंग्स',
      history: 'इतिहास',
      favourites: 'पसंदीदा',
      profile: 'मेरी प्रोफ़ाइल',
      logout: 'लॉग आउट',
      searchPlaceholder: "सर्च करें: एसी रिपेयर, डॉक्टर, प्लंबर, सैलून ('कादरी डेंटल', 'वलचिल एसी')...",
      allIndia: 'संपूर्ण भारत',
      city: 'शहर',
      myGps: 'मेरा जीपीएस',
      liveRadar: 'लाइव रडार',
      liveArena: 'लाइव नीलामी',
      listenAudio: 'सुनें',
      callNow: 'कॉल करें',
      bookSlot: 'बुक स्लॉट',
      bestDeal: 'बेस्ट डील',
      greetingVoice: 'लोकलकेयर में आपका स्वागत है! आपको किस सेवा की आवश्यकता है?'
    }
  };

  function init() {
    renderLanguageSelector();
    applyLanguage(currentLang, false);
  }

  function renderLanguageSelector() {
    let wrapper = document.getElementById('langSelectorWrapper');
    if (wrapper) return;

    // Attach into header-actions before auth button
    const headerActions = document.querySelector('.header-actions');
    if (!headerActions) return;

    wrapper = document.createElement('div');
    wrapper.id = 'langSelectorWrapper';
    wrapper.className = 'lang-selector-dropdown-wrapper';
    wrapper.innerHTML = `
      <button class="action-btn action-btn-ghost header-tool-pill lang-switcher-btn" id="langSwitcherBtn"
        onclick="window.I18nEngine.toggleMenu(event)" title="Change Language / ಭಾಷೆ ಬದಲಾಯಿಸಿ / भाषा बदलें">
        <span style="font-size: 1rem;">🌐</span>
        <strong id="currentLangLabel" style="font-size: 0.78rem; text-transform: uppercase;">${currentLang}</strong>
        <span style="font-size: 0.65rem; opacity: 0.7;">▼</span>
      </button>

      <div class="lang-dropdown-menu" id="langDropdownMenu" style="display: none;">
        <div class="lang-dropdown-title">Choose Language / ಭಾಷೆ</div>
        <button class="lang-opt-btn ${currentLang === 'en' ? 'active' : ''}" onclick="window.I18nEngine.setLanguage('en')">
          <div class="lang-opt-main">
            <span class="lang-flag">🇬🇧</span>
            <strong>English</strong>
          </div>
          <span class="lang-badge">Default</span>
        </button>
        <button class="lang-opt-btn ${currentLang === 'kn' ? 'active' : ''}" onclick="window.I18nEngine.setLanguage('kn')">
          <div class="lang-opt-main">
            <span class="lang-flag">🇮🇳</span>
            <strong>ಕನ್ನಡ</strong>
          </div>
          <span class="lang-badge">Mangalore / KA</span>
        </button>
        <button class="lang-opt-btn ${currentLang === 'hi' ? 'active' : ''}" onclick="window.I18nEngine.setLanguage('hi')">
          <div class="lang-opt-main">
            <span class="lang-flag">🇮🇳</span>
            <strong>हिंदी</strong>
          </div>
          <span class="lang-badge">National</span>
        </button>
      </div>
    `;

    // Insert before auth container or first child
    const authBox = document.getElementById('authContainer') || headerActions.firstChild;
    headerActions.insertBefore(wrapper, authBox);

    // Click outside to close dropdown
    document.addEventListener('click', (e) => {
      if (!wrapper.contains(e.target)) {
        const menu = document.getElementById('langDropdownMenu');
        if (menu) menu.style.display = 'none';
      }
    });
  }

  function toggleMenu(e) {
    if (e) e.stopPropagation();
    const menu = document.getElementById('langDropdownMenu');
    if (!menu) return;
    const isVisible = menu.style.display === 'block';
    menu.style.display = isVisible ? 'none' : 'block';
    if (window.SoundFX && window.SoundFX.playClick) window.SoundFX.playClick();
  }

  function setLanguage(lang) {
    if (!DICTIONARY[lang]) return;
    currentLang = lang;
    localStorage.setItem(STORAGE_KEY, lang);
    applyLanguage(lang, true);

    const menu = document.getElementById('langDropdownMenu');
    if (menu) menu.style.display = 'none';

    // Update active state in dropdown
    document.querySelectorAll('.lang-opt-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('onclick').includes(`'${lang}'`));
    });

    const label = document.getElementById('currentLangLabel');
    if (label) label.textContent = lang.toUpperCase();

    // Voice greeting in selected language
    if (window.VoiceSearch && typeof window.VoiceSearch.speak === 'function') {
      const d = DICTIONARY[lang];
      window.VoiceSearch.speak(d.greetingVoice, d.langCode);
    }

    if (window.LocalCare && window.LocalCare.showToast) {
      const names = { en: 'English', kn: 'ಕನ್ನಡ (Kannada)', hi: 'हिंदी (Hindi)' };
      window.LocalCare.showToast(`Language set to ${names[lang]} ✨`, 'success');
    }
  }

  function applyLanguage(lang, announce = false) {
    const d = DICTIONARY[lang] || DICTIONARY.en;

    // 1. Welcome Hero
    const wTitle = document.querySelector('.welcome-title');
    const wTag = document.querySelector('.welcome-tagline');
    const wDesc = document.querySelector('.welcome-description');
    const wStart = document.getElementById('welcomeGetStartedBtn');
    const wLogin = document.getElementById('welcomeLoginBtn');
    const wSign = document.getElementById('welcomeSignupBtn');

    if (wTitle) wTitle.innerHTML = d.welcomeTitle;
    if (wTag) wTag.textContent = d.welcomeTagline;
    if (wDesc) wDesc.textContent = d.welcomeDesc;
    if (wStart) wStart.innerHTML = `${d.getStarted} <span data-react-icon="arrowRight" data-icon-size="16"></span>`;
    if (wLogin) wLogin.innerHTML = `<span data-react-icon="lock" data-icon-size="16"></span> ${d.login}`;
    if (wSign) wSign.innerHTML = `<span data-react-icon="userPlus" data-icon-size="16"></span> ${d.signUp}`;

    // 2. Navigation items
    const navHome = document.getElementById('navHomeLink');
    const navExplore = document.getElementById('navExploreLink');
    const navDash = document.getElementById('navDashboardLink');
    const navBook = document.getElementById('navBookingsLink');
    const navHist = document.getElementById('navHistoryLink');
    const navFav = document.getElementById('navFavouritesLink');
    const navProf = document.getElementById('navProfileLink');
    const navOut = document.getElementById('navLogoutLink');

    if (navHome) navHome.textContent = d.home;
    if (navExplore) navExplore.textContent = d.explore;
    if (navDash) navDash.textContent = d.dashboard;
    if (navBook) navBook.textContent = d.bookings;
    if (navHist) navHist.textContent = d.history;
    if (navFav) navFav.textContent = d.favourites;
    if (navProf) navProf.textContent = d.profile;
    if (navOut) navOut.textContent = d.logout;

    // 3. Search Input Placeholder
    const omniInput = document.getElementById('omniboxSearchInput');
    if (omniInput) omniInput.placeholder = d.searchPlaceholder;

    // 4. Update React Icons
    if (window.ReactIcons) {
      if (wStart) window.ReactIcons.replaceAll(wStart);
      if (wLogin) window.ReactIcons.replaceAll(wLogin);
      if (wSign) window.ReactIcons.replaceAll(wSign);
    }
  }

  function getCurrentLang() {
    return currentLang;
  }

  function getLangCode() {
    return (DICTIONARY[currentLang] || DICTIONARY.en).langCode;
  }

  function t(key) {
    const d = DICTIONARY[currentLang] || DICTIONARY.en;
    return d[key] || DICTIONARY.en[key] || key;
  }

  return {
    init,
    toggleMenu,
    setLanguage,
    getCurrentLang,
    getLangCode,
    t
  };
})();

// Auto-initialize when DOM ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.I18nEngine.init);
  } else {
    window.I18nEngine.init();
  }
}
