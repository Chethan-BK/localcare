/* ==========================================================================
   Local Care - User Account & Personalized Dashboard Module
   Manages user bookings, quotes history, addresses, notifications, and profile
   ========================================================================== */

window.UserDashboard = (function () {
  'use strict';

  let currentTab = 'bookings';
  let historyFilter = 'all';

  const INDIAN_STATES = [
    'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
    'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa',
    'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka',
    'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
    'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
  ];

  function init() {
    renderDashboardModal();
    updateHeaderProfile();
  }

  function getUser() {
    try {
      const stored = localStorage.getItem('localcare_user');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return window.INITIAL_USER || {
      id: 'usr_guest',
      name: 'Chethan Kumar',
      email: 'chethan@localcare.in',
      phone: '+91 98451 98765',
      city: 'Bengaluru',
      locality: 'Koramangala 4th Block',
      address: '#42, 7th Cross, Koramangala 4th Block',
      state: 'Karnataka',
      district: 'Bengaluru Urban',
      pincode: '560034',
      avatarUrl: ''
    };
  }

  function getBookings() {
    return JSON.parse(localStorage.getItem('localcare_bookings') || 'null') || window.INITIAL_BOOKINGS || [];
  }

  function getQuotes() {
    return JSON.parse(localStorage.getItem('localcare_quotes') || 'null') || window.INITIAL_QUOTES || [];
  }

  function updateHeaderProfile() {
    const user = getUser();
    const avatarEl = document.getElementById('userProfileBtn');
    if (avatarEl) {
      avatarEl.innerHTML = `
        <span class="user-avatar-initials">${user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</span>
        <span class="user-name-text">${user.name.split(' ')[0]}</span>
      `;
    }

    // Dynamic Greeting in Hero
    const greetingEl = document.getElementById('heroUserGreeting');
    if (greetingEl) {
      const hour = new Date().getHours();
      let timeOfDay = 'Day';
      if (hour < 12) timeOfDay = 'Morning';
      else if (hour < 17) timeOfDay = 'Afternoon';
      else timeOfDay = 'Evening';

      greetingEl.innerHTML = `Good ${timeOfDay}, <span class="gradient-text">${user.name.split(' ')[0]}</span>`;
    }
  }

  function renderDashboardModal() {
    if (document.getElementById('userDashboardDialog')) return;

    const dialog = document.createElement('dialog');
    dialog.id = 'userDashboardDialog';
    dialog.className = 'app-dialog user-dashboard-dialog';
    dialog.setAttribute('aria-labelledby', 'userDashTitle');
    dialog.innerHTML = `
      <div class="dialog-content-wrapper dashboard-content-wrapper">
        <div class="dialog-header">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <div class="user-dash-avatar" id="dashAvatar">CK</div>
            <div>
              <h3 class="dialog-title" id="userDashTitle">My Account & Activity</h3>
              <small style="color: var(--text-secondary);" id="dashUserPhone">+91 98451 98765 • Bengaluru</small>
            </div>
          </div>
          <button class="dialog-close-btn" onclick="document.getElementById('userDashboardDialog').close()" aria-label="Close dashboard">✕</button>
        </div>

        <div class="dashboard-body-container">
          <!-- Sidebar Tabs -->
          <div class="dashboard-sidebar-tabs">
            <button class="dash-tab-btn active" data-tab="bookings">
              <span>📅</span> My Bookings
              <span class="dash-tab-badge" id="dashBookingsBadge">1</span>
            </button>
            <button class="dash-tab-btn" data-tab="rewards">
              <span>🎁</span> CareRewards
              <span class="dash-tab-badge" style="background: linear-gradient(135deg, #f59e0b, #ef4444); color: white;">SPIN 🪙</span>
            </button>
            <button class="dash-tab-btn" data-tab="quotes">
              <span>⚡</span> My Quotes
              <span class="dash-tab-badge" id="dashQuotesBadge">1</span>
            </button>
            <button class="dash-tab-btn" data-tab="saved">
              <span>❤️</span> Saved Listings
            </button>
            <button class="dash-tab-btn" data-tab="history">
              <span>🕒</span> Browsing History
            </button>
            <button class="dash-tab-btn" data-tab="myreviews">
              <span>⭐</span> My Reviews
            </button>
            <button class="dash-tab-btn" data-tab="addresses">
              <span>📍</span> Saved Addresses
            </button>
            <button class="dash-tab-btn" data-tab="notifications">
              <span>🔔</span> Notifications
              <span class="dash-tab-badge alert" id="dashNotifBadge">2</span>
            </button>
            <button class="dash-tab-btn" data-tab="profile">
              <span>⚙️</span> Profile Settings
            </button>
          </div>

          <!-- Main Content Area -->
          <div class="dashboard-main-panel" id="dashMainPanel">
            <!-- Rendered dynamically -->
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(dialog);
    bindTabEvents();
  }

  function bindTabEvents() {
    document.querySelectorAll('.dash-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        openTab(tab);
      });
    });
  }

  function openTab(tabName = 'bookings') {
    currentTab = tabName;
    document.querySelectorAll('.dash-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === currentTab);
    });
    renderActiveTabContent();
    updateOverviewStats();
  }

  function openDashboard(defaultTab = 'bookings') {
    currentTab = defaultTab;
    if (window.LocalCare && typeof window.LocalCare.showView === 'function') {
      window.LocalCare.showView('dashboard', defaultTab);
      return;
    }

    const dialog = document.getElementById('userDashboardDialog');
    if (!dialog) return;

    document.querySelectorAll('.dash-tab-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-tab') === currentTab);
    });

    renderActiveTabContent();
    dialog.showModal();
  }

  async function updateOverviewStats() {
    const user = getUser();
    const initials = (user.name || 'User').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
    const firstName = (user.name || 'User').split(' ')[0];

    const hour = new Date().getHours();
    let timeOfDay = 'Day';
    if (hour < 12) timeOfDay = 'Morning';
    else if (hour < 17) timeOfDay = 'Afternoon';
    else timeOfDay = 'Evening';

    const pageAvatar = document.getElementById('pageDashAvatar');
    if (pageAvatar) pageAvatar.textContent = initials;

    const pageGreeting = document.getElementById('pageDashGreeting');
    if (pageGreeting) {
      pageGreeting.innerHTML = `Good ${timeOfDay}, <span class="gradient-text">${firstName}</span>`;
    }

    const pageContact = document.getElementById('pageDashUserContact');
    if (pageContact) {
      pageContact.innerHTML = `📱 ${user.phone || '+91 98451 98765'} • 📍 ${user.locality || user.address || ''}${user.locality ? ', ' : ''}${user.city || 'Bengaluru'}${user.state ? ', ' + user.state : ''}`;
    }

    const dashAvatar = document.getElementById('dashAvatar');
    if (dashAvatar) dashAvatar.textContent = initials;
    const dashPhone = document.getElementById('dashUserPhone');
    if (dashPhone) dashPhone.textContent = `${user.phone || ''} • ${user.city || 'Bengaluru'}`;

    const bookings = getBookings();
    const pageBookings = document.getElementById('pageStatBookings');
    if (pageBookings) pageBookings.textContent = bookings.length;
    const badgeBookings = document.getElementById('pageDashBookingsBadge');
    if (badgeBookings) badgeBookings.textContent = bookings.length;

    const quotes = getQuotes();
    const directEnquiries = JSON.parse(localStorage.getItem('localcare_enquiries') || '[]');
    const totalQuotes = quotes.length + directEnquiries.length;
    const pageQuotes = document.getElementById('pageStatQuotes');
    if (pageQuotes) pageQuotes.textContent = totalQuotes;
    const badgeQuotes = document.getElementById('pageDashQuotesBadge');
    if (badgeQuotes) badgeQuotes.textContent = totalQuotes;

    const savedIds = new Set(JSON.parse(localStorage.getItem('localcare_saved') || '[]'));
    const pageSaved = document.getElementById('pageStatSaved');
    if (pageSaved) pageSaved.textContent = savedIds.size;

    let allHistory = [];
    if (window.UserHistory && typeof window.UserHistory.getHistory === 'function') {
      allHistory = await window.UserHistory.getHistory('all');
    } else {
      try { allHistory = JSON.parse(localStorage.getItem('localcare_user_history') || '[]'); } catch (e) {}
    }
    const pageHistory = document.getElementById('pageStatHistory');
    if (pageHistory) pageHistory.textContent = allHistory.length;
    const badgeHistory = document.getElementById('pageDashHistoryBadge');
    if (badgeHistory) badgeHistory.textContent = allHistory.length;
<<<<<<< Updated upstream

    const pageProfile = document.getElementById('pageStatProfile');
    if (pageProfile) {
      let coins = parseInt(localStorage.getItem('localcare_carecoins') || '0', 10);
      if (!coins) {
        coins = 250 + (bookings.length * 100) + (allHistory.length * 10);
        localStorage.setItem('localcare_carecoins', coins);
      }
      pageProfile.innerHTML = `<span style="color:#d97706; font-weight:800;">Gold VIP</span> <small style="font-size:0.72rem; opacity:0.85; font-weight:600;">(${coins} Coins)</small>`;
    }
=======
>>>>>>> Stashed changes
  }

  function renderActiveTabContent() {
    const panels = [
      document.getElementById('pageDashMainPanel'),
      document.getElementById('dashMainPanel')
    ].filter(Boolean);

    if (panels.length === 0) return;

    panels.forEach(panel => {
      if (currentTab === 'bookings') {
        renderBookingsTab(panel);
<<<<<<< Updated upstream
      } else if (currentTab === 'rewards') {
        renderRewardsTab(panel);
=======
>>>>>>> Stashed changes
      } else if (currentTab === 'quotes') {
        renderQuotesTab(panel);
      } else if (currentTab === 'saved') {
        renderSavedTab(panel);
      } else if (currentTab === 'history') {
        renderHistoryTab(panel);
      } else if (currentTab === 'myreviews') {
        renderMyReviewsTab(panel);
      } else if (currentTab === 'addresses') {
        renderAddressesTab(panel);
      } else if (currentTab === 'notifications') {
        renderNotificationsTab(panel);
      } else if (currentTab === 'profile') {
        renderProfileTab(panel);
      }
    });

    try { updateOverviewStats(); } catch (e) {}
  }

  function renderBookingsTab(panel) {
    const bookings = getBookings();
    document.getElementById('dashBookingsBadge').textContent = bookings.length;

    if (bookings.length === 0) {
      panel.innerHTML = `
        <div class="dash-empty-state">
          <div class="empty-icon">📅</div>
          <h4>No Bookings Yet</h4>
          <p>Book verified home repairs, doctor appointments, or salon therapies near you.</p>
        </div>
      `;
      return;
    }

    panel.innerHTML = `
      <div class="dash-tab-header">
        <h4>My Service Appointments (${bookings.length})</h4>
      </div>
      <div class="dash-cards-list">
        ${bookings.map(bk => `
          <div class="dash-booking-card">
            <div class="bk-card-top">
              <img src="${bk.businessImage || 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=200&q=80'}" alt="${bk.businessName}" class="bk-thumb" />
              <div class="bk-info">
                <div class="bk-title-row">
                  <h4 class="bk-service-title">${bk.serviceName}</h4>
                  <span class="bk-status-pill ${bk.status === 'On The Way' ? 'active' : ''}">${bk.status}</span>
                </div>
                <div class="bk-biz-name">📍 ${bk.businessName}</div>
                <div class="bk-schedule">📅 ${bk.date} • ⏰ ${bk.timeSlot}</div>
                <div class="bk-price">Paid: <strong>₹${bk.price}</strong> • Booking ID: <small>${bk.id}</small></div>
              </div>
            </div>

            <div class="bk-card-bottom">
              ${bk.status === 'On The Way' ? `
                <div class="bk-tech-chip">
                  <span>🏍️ Technician ${bk.technician ? bk.technician.name : 'Assigned'} is on the way (OTP: <strong>${bk.otp || '5192'}</strong>)</span>
                </div>
                <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-top:0.4rem;">
                  <button class="action-btn action-btn-primary" onclick="window.UserDashboard.trackBooking('${bk.id}')">
                    <span>📍</span> Track Live
                  </button>
                  <button class="action-btn action-btn-outline" onclick="window.UserDashboard.openInvoiceModal('${bk.id}')">
                    📄 GST Invoice
                  </button>
                  <button class="action-btn action-btn-outline" style="color:#16a34a; border-color:rgba(22,163,74,0.3);" onclick="window.UserDashboard.contactProWhatsApp('${bk.id}')">
                    💬 WhatsApp Pro
                  </button>
                </div>
              ` : `
                <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                  <button class="action-btn action-btn-outline" onclick="window.UserDashboard.openInvoiceModal('${bk.id}')">
                    📄 Download GST Invoice
                  </button>
                  <button class="action-btn action-btn-outline" style="color:#16a34a; border-color:rgba(22,163,74,0.3);" onclick="window.UserDashboard.contactProWhatsApp('${bk.id}')">
                    💬 WhatsApp Pro
                  </button>
                </div>
              `}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderQuotesTab(panel) {
    const quotes = getQuotes();
    const directEnquiries = JSON.parse(localStorage.getItem('localcare_enquiries') || '[]');
    const totalCount = quotes.length + directEnquiries.length;
    const badge = document.getElementById('dashQuotesBadge');
    if (badge) badge.textContent = totalCount;

    if (totalCount === 0) {
      panel.innerHTML = `
        <div class="dash-empty-state">
          <div class="empty-icon">⚡</div>
          <h4>No Active Quote Requests or Enquiries</h4>
          <p>Broadcast custom requirements to multiple pros or send direct enquiries to top-rated businesses.</p>
          <button class="action-btn action-btn-primary" onclick="window.QuoteMarketplace.openQuotesModal()">Request Quotes Now</button>
        </div>
      `;
      return;
    }

    panel.innerHTML = `
      <div class="dash-tab-header">
        <h4>My Enquiries & Quotes (${totalCount})</h4>
        <button class="action-btn action-btn-primary" style="font-size: 0.82rem; padding: 0.35rem 0.75rem;" onclick="window.QuoteMarketplace.openQuotesModal()">
          + New Quote Request
        </button>
      </div>
      <div class="dash-cards-list">
        ${directEnquiries.map((enq, idx) => `
          <div class="dash-booking-card" style="border-left: 4px solid var(--primary); background: rgba(255,104,0,0.03);">
            <div class="bk-info" style="width: 100%;">
              <div class="bk-title-row">
                <h4 class="bk-service-title">${enq.businessName || 'Direct Business Enquiry'}</h4>
                <span class="bk-status-pill active" style="background: rgba(16,185,129,0.15); color: #059669;">${enq.status || 'Enquiry Received'}</span>
              </div>
              <div class="bk-biz-name">📅 Preferred Date: ${enq.preferredDate || 'Earliest'} • ⏱️ Urgency: ${enq.urgency || 'Immediate'}</div>
              <p style="font-size: 0.88rem; color: var(--text-secondary); margin: 0.4rem 0;">"${enq.requirement}"</p>
              <div style="font-size: 0.78rem; color: var(--text-muted);">Sent on: ${new Date(enq.timestamp || Date.now()).toLocaleDateString()} • Representative will call ${enq.customerPhone || ''}</div>
            </div>
          </div>
        `).join('')}

        ${quotes.map(qt => `
          <div class="dash-booking-card">
            <div class="bk-info" style="width: 100%;">
              <div class="bk-title-row">
                <h4 class="bk-service-title">${qt.title}</h4>
                <span class="bk-status-pill active">${qt.status}</span>
              </div>
              <div class="bk-biz-name">📍 ${qt.locality} • ⏱️ ${qt.urgency}</div>
              <div class="bk-schedule">Budget: ${qt.budget} • Created: ${qt.createdAt}</div>
              
              <!-- Bids preview list -->
              <div style="margin-top: 0.75rem; border-top: 1px dashed var(--border-subtle); padding-top: 0.75rem;">
                <div style="font-size: 0.8rem; font-weight: 700; color: var(--text-secondary); margin-bottom: 0.5rem;">Received Bids (${qt.bids ? qt.bids.length : 0}):</div>
                ${(qt.bids || []).map(b => `
                  <div style="display: flex; justify-content: space-between; align-items: center; background: var(--bg-subtle); padding: 0.5rem 0.75rem; border-radius: var(--radius-sm); margin-bottom: 0.4rem; font-size: 0.82rem;">
                    <div>
                      <strong>${b.proName}</strong> (★ ${b.rating}) • ${b.eta}
                    </div>
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                      <strong style="color: var(--primary);">₹${b.price}</strong>
                      <button class="action-btn action-btn-primary" style="padding: 0.2rem 0.5rem; font-size: 0.75rem;" onclick="window.QuoteMarketplace.acceptBid('${b.proName}', ${b.price})">Accept</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderSavedTab(panel) {
    const savedIds = new Set(JSON.parse(localStorage.getItem('localcare_saved') || '[]'));
    const all = (typeof getAllBusinesses === 'function') ? getAllBusinesses() : (window.INITIAL_BUSINESSES || []);
    const savedBusinesses = all.filter(b => savedIds.has(b.id));

    if (savedBusinesses.length === 0) {
      panel.innerHTML = `
        <div class="dash-empty-state">
          <div class="empty-icon">❤️</div>
          <h4>No Saved Listings</h4>
          <p>Click the heart icon on any business card to save it for instant access later.</p>
        </div>
      `;
      return;
    }

    panel.innerHTML = `
      <div class="dash-tab-header">
        <h4>Saved Businesses & Providers (${savedBusinesses.length})</h4>
      </div>
      <div class="dash-cards-list">
        ${savedBusinesses.map(b => `
          <div class="dash-booking-card">
            <div class="bk-card-top">
              <img src="${b.image}" alt="${b.name}" class="bk-thumb" />
              <div class="bk-info">
                <div class="bk-title-row">
                  <h4 class="bk-service-title">${b.name}</h4>
                  <span class="rating-tag">★ ${b.rating}</span>
                </div>
                <div class="bk-biz-name">📍 ${b.locality}, ${b.city}</div>
                <div class="bk-schedule">Starts at ₹${b.startingPrice || 299} • ${b.operatingHours}</div>
              </div>
            </div>
            <div class="bk-card-bottom" style="gap: 0.5rem;">
              <button class="action-btn action-btn-primary" onclick="window.LocalCare.openBookingById('${b.id}')">Book Service</button>
              <button class="action-btn action-btn-outline" onclick="window.LocalCare.openCallModalById('${b.id}')">Call</button>
              <button class="action-btn action-btn-ghost" onclick="window.LocalCare.toggleBookmark('${b.id}'); window.UserDashboard.renderActiveTabContent();">Remove</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderAddressesTab(panel) {
    const user = getUser();
    panel.innerHTML = `
      <div class="dash-tab-header">
        <h4>Saved Delivery & Service Addresses</h4>
      </div>
      <div class="dash-cards-list">
        ${(user.savedAddresses || []).map((addr, idx) => `
          <div class="dash-booking-card" style="padding: 1rem;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
              <div>
                <span class="bid-badge">${addr.label} ${addr.default ? '(Default)' : ''}</span>
                <p style="margin-top: 0.5rem; font-size: 0.92rem; color: var(--text-primary);">${addr.address}</p>
              </div>
              <button class="action-btn action-btn-ghost" onclick="window.LocalCare.showToast('Address set as primary', 'info')">Use</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderNotificationsTab(panel) {
    const user = getUser();
    panel.innerHTML = `
      <div class="dash-tab-header">
        <h4>Notifications & Alerts</h4>
        <button class="action-btn action-btn-ghost" style="font-size: 0.8rem;" onclick="window.LocalCare.showToast('All notifications marked as read', 'info')">Mark all read</button>
      </div>
      <div class="dash-cards-list">
        ${(user.notifications || []).map(notif => `
          <div class="dash-booking-card" style="padding: 1rem; ${notif.unread ? 'border-left: 4px solid var(--primary);' : ''}">
            <div style="display: flex; justify-content: space-between;">
              <strong style="font-size: 0.95rem;">${notif.title}</strong>
              <small style="color: var(--text-muted);">${notif.time}</small>
            </div>
            <p style="color: var(--text-secondary); font-size: 0.88rem; margin-top: 0.3rem;">${notif.message}</p>
          </div>
        `).join('')}
      </div>
    `;
  }

  async function renderHistoryTab(panel) {
    let allHistory = [];
    if (window.UserHistory && typeof window.UserHistory.getHistory === 'function') {
      allHistory = await window.UserHistory.getHistory('all');
    } else {
      try {
        allHistory = JSON.parse(localStorage.getItem('localcare_user_history') || '[]');
      } catch (e) { allHistory = []; }
    }

    const filteredHistory = historyFilter === 'all'
      ? allHistory
      : allHistory.filter(h => h.activity_type === historyFilter);

    // Counts for filter chips
    const counts = {
      all: allHistory.length,
      search: allHistory.filter(h => h.activity_type === 'search').length,
      location: allHistory.filter(h => h.activity_type === 'location').length,
      view_business: allHistory.filter(h => h.activity_type === 'view_business').length,
      category: allHistory.filter(h => h.activity_type === 'category').length,
      booking: allHistory.filter(h => h.activity_type === 'booking').length,
      enquiry: allHistory.filter(h => h.activity_type === 'enquiry').length,
      favourite: allHistory.filter(h => h.activity_type === 'favourite').length
    };

    panel.innerHTML = `
      <div class="dash-tab-header" style="flex-wrap: wrap; gap: 0.75rem;">
        <div>
          <h4>My Activity History (${filteredHistory.length})</h4>
          <p style="font-size: 0.8rem; color: var(--text-secondary); margin: 0.15rem 0 0 0;">
            Automatically saved to backend database. Persists across login sessions.
          </p>
        </div>
        ${filteredHistory.length > 0 ? `
          <button class="action-btn action-btn-ghost" style="color: #dc2626; border-color: rgba(239,68,68,0.3); font-size: 0.78rem; padding: 0.35rem 0.75rem;" onclick="window.UserDashboard.clearCurrentHistory()">
            <span>🗑️</span> Clear ${historyFilter === 'all' ? 'All History' : 'Filtered'}
          </button>
        ` : ''}
      </div>

      <!-- Filter Chips Row -->
      <div class="history-filter-chips-row" style="display: flex; gap: 0.4rem; overflow-x: auto; padding-bottom: 0.6rem; margin-bottom: 1rem; border-bottom: 1px solid var(--border-subtle); scrollbar-width: none;">
        <button class="location-tab-btn ${historyFilter === 'all' ? 'active' : ''}" onclick="window.UserDashboard.setHistoryFilter('all')">
          All (${counts.all})
        </button>
        <button class="location-tab-btn ${historyFilter === 'search' ? 'active' : ''}" onclick="window.UserDashboard.setHistoryFilter('search')">
          🔍 Searches (${counts.search})
        </button>
        <button class="location-tab-btn ${historyFilter === 'location' ? 'active' : ''}" onclick="window.UserDashboard.setHistoryFilter('location')">
          📍 Locations (${counts.location})
        </button>
        <button class="location-tab-btn ${historyFilter === 'view_business' ? 'active' : ''}" onclick="window.UserDashboard.setHistoryFilter('view_business')">
          👁️ Viewed (${counts.view_business})
        </button>
        <button class="location-tab-btn ${historyFilter === 'category' ? 'active' : ''}" onclick="window.UserDashboard.setHistoryFilter('category')">
          🏷️ Categories (${counts.category})
        </button>
        <button class="location-tab-btn ${historyFilter === 'booking' ? 'active' : ''}" onclick="window.UserDashboard.setHistoryFilter('booking')">
          📅 Bookings (${counts.booking})
        </button>
        <button class="location-tab-btn ${historyFilter === 'enquiry' ? 'active' : ''}" onclick="window.UserDashboard.setHistoryFilter('enquiry')">
          💬 Enquiries (${counts.enquiry})
        </button>
        <button class="location-tab-btn ${historyFilter === 'favourite' ? 'active' : ''}" onclick="window.UserDashboard.setHistoryFilter('favourite')">
          ❤️ Favourites (${counts.favourite})
        </button>
      </div>

      <!-- History Items List -->
      ${filteredHistory.length === 0 ? `
        <div class="dash-empty-state" style="padding: 2.5rem 1rem;">
          <div class="empty-icon">🕒</div>
          <h4>No Activity Found</h4>
          <p>Searches, viewed businesses, selected locations, bookings, and enquiries will automatically appear here with timestamps.</p>
        </div>
      ` : `
        <div class="dash-cards-list history-cards-list">
          ${filteredHistory.map(item => {
            const dt = (window.UserHistory && window.UserHistory.formatDateTime)
              ? window.UserHistory.formatDateTime(item.created_at || item.timestamp)
              : { formatted: new Date(item.created_at || item.timestamp || Date.now()).toLocaleString(), relative: 'Recently' };
            const icon = (window.UserHistory && window.UserHistory.getActivityIcon)
              ? window.UserHistory.getActivityIcon(item.activity_type)
              : '🕒';
            const typeLabel = (item.activity_type || 'activity').replace('_', ' ').toUpperCase();
            return `
              <div class="dash-booking-card history-item-card" style="padding: 0.9rem 1.1rem; display: flex; justify-content: space-between; align-items: flex-start; gap: 0.75rem;">
                <div style="display: flex; gap: 0.75rem; align-items: flex-start; flex: 1;">
                  <div class="history-item-icon-box" style="width: 36px; height: 36px; border-radius: var(--radius-md); background: var(--bg-subtle); display: flex; align-items: center; justify-content: center; font-size: 1.1rem; flex-shrink: 0; border: 1px solid var(--border-subtle);">
                    ${icon}
                  </div>
                  <div style="flex: 1;">
                    <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.25rem;">
                      <span class="badge badge-subtle" style="font-size: 0.68rem; padding: 2px 6px; font-weight: 700; text-transform: uppercase;">${typeLabel}</span>
                      <strong style="font-size: 0.92rem; color: var(--text-primary);">${item.title}</strong>
                    </div>

                    ${item.details && item.details.query ? `
                      <div style="font-size: 0.82rem; color: var(--text-secondary); margin-bottom: 0.2rem;">Query: "${item.details.query}"</div>
                    ` : ''}
                    ${item.details && item.details.locality ? `
                      <div style="font-size: 0.82rem; color: var(--text-secondary); margin-bottom: 0.2rem;">Locality: ${item.details.locality}, ${item.details.city || ''}</div>
                    ` : ''}

                    <div style="display: flex; align-items: center; gap: 0.6rem; font-size: 0.78rem; color: var(--text-muted); margin-top: 0.35rem;">
                      <span>🕒 ${dt.formatted}</span>
                      <span>•</span>
                      <span style="color: var(--primary); font-weight: 600;">${dt.relative}</span>
                    </div>
                  </div>
                </div>

                <div style="display: flex; align-items: center; gap: 0.4rem; flex-shrink: 0;">
                  ${item.activity_type === 'search' && item.details && item.details.query ? `
                    <button class="action-btn action-btn-outline" style="font-size: 0.75rem; padding: 0.25rem 0.55rem;" onclick="document.getElementById('userDashboardDialog')?.close(); if (window.LocalCare && window.LocalCare.searchQuery) { window.LocalCare.searchQuery('${(item.details.query || '').replace(/'/g, "\\'")}'); }">
                      Search
                    </button>
                  ` : ''}
                  ${item.activity_type === 'view_business' && item.details && item.details.businessId ? `
                    <button class="action-btn action-btn-outline" style="font-size: 0.75rem; padding: 0.25rem 0.55rem;" onclick="document.getElementById('userDashboardDialog')?.close(); if (window.LocalCare && window.LocalCare.openDetailModalById) { window.LocalCare.openDetailModalById('${item.details.businessId}'); }">
                      View
                    </button>
                  ` : ''}
                  ${item.activity_type === 'location' && item.details && item.details.city ? `
                    <button class="action-btn action-btn-outline" style="font-size: 0.75rem; padding: 0.25rem 0.55rem;" onclick="document.getElementById('userDashboardDialog')?.close(); if (window.LocalCare && window.LocalCare.setCity) { window.LocalCare.setCity('${(item.details.city || '').replace(/'/g, "\\'")}'); }">
                      Switch
                    </button>
                  ` : ''}
                  <button class="action-btn action-btn-ghost" style="color: #ef4444; padding: 0.25rem 0.5rem; font-size: 0.8rem;" title="Delete this record" onclick="window.UserDashboard.deleteHistoryItem('${item.id}')">
                    ✕
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  function setHistoryFilter(filter) {
    historyFilter = filter;
    renderActiveTabContent();
  }

  async function deleteHistoryItem(id) {
    if (window.UserHistory) {
      await window.UserHistory.deleteActivity(id);
    }
    renderActiveTabContent();
    if (window.LocalCare && window.LocalCare.showToast) {
      window.LocalCare.showToast('Activity record removed', 'info');
    }
  }

  async function clearCurrentHistory() {
    if (confirm(`Are you sure you want to clear ${historyFilter === 'all' ? 'all activity history' : 'filtered history'}?`)) {
      if (window.UserHistory) {
        await window.UserHistory.clearHistory(historyFilter);
      }
      renderActiveTabContent();
      if (window.LocalCare && window.LocalCare.showToast) {
        window.LocalCare.showToast('Activity history cleared', 'info');
      }
    }
  }

  function refreshHistoryTab() {
    if (currentTab === 'history') {
      renderActiveTabContent();
    }
  }

  function renderProfileTab(panel) {
    const user = getUser();
    const initials = (user.name || user.fullName || 'User').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    panel.innerHTML = `
      <div class="dash-tab-header">
        <div>
          <h4>My Profile & Personal Information</h4>
          <p style="font-size: 0.8rem; color: var(--text-secondary); margin: 0.15rem 0 0 0;">
            View and edit your personal information, profile photo, mobile number, and doorstep delivery address.
          </p>
        </div>
      </div>

      <!-- Avatar Preview Banner -->
      <div style="display: flex; align-items: center; gap: 1.25rem; padding: 1.25rem; background: var(--bg-subtle); border-radius: var(--radius-lg); margin-bottom: 1.25rem; border: 1px solid var(--border-subtle);">
        <div style="position: relative;">
          ${user.avatarUrl ? `
            <img src="${user.avatarUrl}" alt="${user.name}" style="width: 72px; height: 72px; border-radius: var(--radius-full); object-fit: cover; border: 3px solid var(--primary);" id="profileAvatarImg" />
          ` : `
            <div style="width: 72px; height: 72px; border-radius: var(--radius-full); background: linear-gradient(135deg, var(--primary) 0%, #ff8a00 100%); color: #fff; font-size: 1.7rem; font-weight: 800; display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-sm);" id="profileAvatarImg">
              ${initials}
            </div>
          `}
        </div>
        <div style="flex: 1;">
          <h4 style="margin: 0; font-size: 1.15rem; color: var(--text-primary);">${user.name || user.fullName || 'Neighbor'}</h4>
          <p style="margin: 0.2rem 0 0.4rem 0; font-size: 0.84rem; color: var(--text-secondary);">${user.email || ''} • ${user.phone || user.mobile || ''}</p>
          <span class="badge badge-subtle" style="font-size: 0.72rem; padding: 2px 8px; color: var(--primary); font-weight: 700;">Verified Customer Account</span>
        </div>
      </div>

      <form id="dashProfileForm" style="display: flex; flex-direction: column; gap: 1rem;">
        <div class="form-group">
          <label class="form-label" for="dashProfileFullName">Full Name *</label>
          <input type="text" id="dashProfileFullName" class="form-input" value="${user.name || user.fullName || ''}" required />
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div class="form-group">
            <label class="form-label" for="dashProfileEmail">Email Address</label>
            <input type="email" id="dashProfileEmail" class="form-input" value="${user.email || ''}" readonly style="background: var(--bg-subtle); cursor: not-allowed;" title="Registered account email" />
          </div>
          <div class="form-group">
            <label class="form-label" for="dashProfilePhone">Mobile Number *</label>
            <input type="tel" id="dashProfilePhone" class="form-input" value="${user.mobile || user.phone || ''}" required />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="dashProfileAvatarUrl">Profile Photo URL (optional)</label>
          <input type="url" id="dashProfileAvatarUrl" class="form-input" placeholder="https://images.unsplash.com/photo-..." value="${user.avatarUrl || ''}" />
        </div>

        <div class="form-group">
          <label class="form-label" for="dashProfileAddress">Address (House / Flat / Street / Landmark) *</label>
          <input type="text" id="dashProfileAddress" class="form-input" value="${user.address || ''}" placeholder="e.g. #42, 7th Cross, Koramangala 4th Block" required />
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div class="form-group">
            <label class="form-label" for="dashProfileState">State *</label>
            <select id="dashProfileState" class="form-input" required>
              <option value="" disabled>Select State</option>
              ${INDIAN_STATES.map(s => `<option value="${s}" ${(user.state || 'Karnataka') === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="dashProfileDistrict">District *</label>
            <input type="text" id="dashProfileDistrict" class="form-input" value="${user.district || 'Bengaluru Urban'}" required />
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
          <div class="form-group">
            <label class="form-label" for="dashProfileCity">City / Village *</label>
            <input type="text" id="dashProfileCity" class="form-input" value="${user.city || 'Bengaluru'}" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="dashProfilePincode">PIN Code (6 digits) *</label>
            <input type="text" id="dashProfilePincode" class="form-input" value="${user.pincode || '560034'}" maxlength="6" pattern="[0-9]{6}" required />
          </div>
        </div>

        <div style="display: flex; gap: 0.75rem; margin-top: 0.5rem;">
          <button type="submit" class="action-btn action-btn-primary" style="padding: 0.75rem 1.5rem;" id="saveProfileBtn">
            Save Profile Changes
          </button>
        </div>
      </form>
    `;

    document.getElementById('dashProfileForm')?.addEventListener('submit', handleSaveProfile);
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    const user = getUser();
    const token = localStorage.getItem('localcare_token');
    const saveBtn = document.getElementById('saveProfileBtn');

    const fullName = document.getElementById('dashProfileFullName')?.value.trim();
    const mobile = document.getElementById('dashProfilePhone')?.value.trim();
    const avatarUrl = document.getElementById('dashProfileAvatarUrl')?.value.trim();
    const address = document.getElementById('dashProfileAddress')?.value.trim();
    const state = document.getElementById('dashProfileState')?.value;
    const district = document.getElementById('dashProfileDistrict')?.value.trim();
    const city = document.getElementById('dashProfileCity')?.value.trim();
    const pincode = document.getElementById('dashProfilePincode')?.value.trim();

    if (!fullName || !mobile || !address || !state || !district || !city || !pincode) {
      if (window.LocalCare && window.LocalCare.showToast) {
        window.LocalCare.showToast('Please fill in all required profile fields.', 'warning');
      }
      return;
    }

    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.textContent = 'Saving Changes...';
    }

    try {
      if (token) {
        const url = (window.AuthService && typeof window.AuthService.getApiUrl === 'function')
          ? window.AuthService.getApiUrl('/api/auth/profile')
          : '/api/auth/profile';

        const res = await fetch(url, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            fullName,
            mobile,
            avatarUrl,
            address,
            state,
            district,
            city,
            pincode
          })
        });

        let resData = null;
        try {
          const text = await res.text();
          resData = text ? JSON.parse(text) : null;
        } catch (e) {}

        if (!res.ok) {
          throw new Error((resData && (resData.error || resData.message)) || 'Failed to update profile on server.');
        }
      }

      user.name = fullName;
      user.fullName = fullName;
      user.phone = mobile;
      user.mobile = mobile;
      user.avatarUrl = avatarUrl;
      user.address = address;
      user.state = state;
      user.district = district;
      user.city = city;
      user.pincode = pincode;

      localStorage.setItem('localcare_user', JSON.stringify(user));
      updateHeaderProfile();

      if (window.UserHistory) {
        window.UserHistory.recordActivity('profile', `Updated profile and address details (${city})`, { city, pincode });
      }

      if (window.LocalCare && window.LocalCare.showToast) {
        window.LocalCare.showToast('✅ Profile & address saved to database successfully!', 'success');
      }

      renderProfileTab(document.getElementById('dashMainPanel'));
    } catch (err) {
      if (window.LocalCare && window.LocalCare.showToast) {
        window.LocalCare.showToast(`⚠️ ${err.message}`, 'error');
      }
    } finally {
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Profile Changes';
      }
    }
<<<<<<< Updated upstream
  }

  /* ==========================================================================
     CareRewards & Interactive Daily Spin Wheel
     ========================================================================== */
  let isSpinning = false;

  function renderRewardsTab(panel) {
    const user = getUser();
    const bookings = getBookings();
    let coins = parseInt(localStorage.getItem('localcare_carecoins') || '0', 10);
    if (!coins) {
      coins = 350 + (bookings.length * 100);
      localStorage.setItem('localcare_carecoins', coins);
    }

    const lastSpinDate = localStorage.getItem('localcare_last_spin_date');
    const todayStr = new Date().toISOString().slice(0, 10);
    const canSpin = lastSpinDate !== todayStr;

    panel.innerHTML = `
      <div class="dash-tab-header">
        <div>
          <h4>🎁 CareRewards & Daily Spin Wheel</h4>
          <p style="color: var(--text-secondary); font-size: 0.85rem;">Win daily CareCoins, instant flat-discount vouchers, and VIP priority passes.</p>
        </div>
        <div class="rewards-coin-badge">
          <span>🪙</span> <strong id="rewardsCoinsDisplay">${coins}</strong> CareCoins
        </div>
      </div>

      <div class="rewards-workspace-grid">
        <!-- Wheel Card -->
        <div class="rewards-wheel-card">
          <div class="wheel-canvas-container">
            <div class="wheel-pointer-arrow">▼</div>
            <div class="rewards-wheel-disc" id="rewardsWheelDisc">
              <div class="wheel-slice slice-1"><span>🪙 100</span></div>
              <div class="wheel-slice slice-2"><span>🎟️ ₹150</span></div>
              <div class="wheel-slice slice-3"><span>🪙 50</span></div>
              <div class="wheel-slice slice-4"><span>⚡ VIP</span></div>
              <div class="wheel-slice slice-5"><span>🪙 250</span></div>
              <div class="wheel-slice slice-6"><span>🎁 20%</span></div>
              <div class="wheel-center-hub">🎯</div>
            </div>
          </div>

          <button class="action-btn action-btn-primary rewards-spin-btn" id="rewardsSpinBtn" ${canSpin ? '' : 'disabled'} onclick="window.UserDashboard.spinWheel()">
            <span>🎰</span> ${canSpin ? 'Spin to Win Today!' : 'Spun Today! Come Back Tomorrow'}
          </button>
          <p class="wheel-subtext" id="wheelSpinStatus">
            ${canSpin ? '✨ 1 Free Daily Spin Available' : '✅ Today\'s reward claimed! Next spin tomorrow at 12:00 AM.'}
          </p>
        </div>

        <!-- Right Side: Vouchers & VIP Tiers -->
        <div class="rewards-info-col">
          <div class="rewards-vip-card">
            <div class="vip-card-header">
              <span class="vip-shield-icon">👑</span>
              <div>
                <h5>Gold VIP Member Status</h5>
                <small>Earn 10 CareCoins per ₹100 spent • Priority technician dispatch</small>
              </div>
            </div>
            <div class="vip-progress-bar">
              <div class="vip-progress-fill" style="width: 75%;"></div>
            </div>
            <div class="vip-progress-meta">
              <span>750 / 1,000 XP to Diamond VIP</span>
              <span>1 Coin = ₹1 Discount</span>
            </div>
          </div>

          <div class="rewards-vouchers-card">
            <h5>🎟️ Active Exclusive Coupons</h5>
            <div class="voucher-list">
              <div class="voucher-ticket">
                <div class="voucher-left">
                  <div class="voucher-code">WELCOME100</div>
                  <div class="voucher-desc">Flat ₹100 OFF on your next doorstep repair or salon service</div>
                </div>
                <button class="action-btn action-btn-outline voucher-copy-btn" onclick="window.UserDashboard.copyVoucher('WELCOME100')">
                  Copy
                </button>
              </div>
              <div class="voucher-ticket">
                <div class="voucher-left">
                  <div class="voucher-code">CARE50</div>
                  <div class="voucher-desc">50 CareCoins bonus on any AC or Plumbing service</div>
                </div>
                <button class="action-btn action-btn-outline voucher-copy-btn" onclick="window.UserDashboard.copyVoucher('CARE50')">
                  Copy
                </button>
              </div>
              <div class="voucher-ticket">
                <div class="voucher-left">
                  <div class="voucher-code">SAFETYFIRST</div>
                  <div class="voucher-desc">Free ₹10,000 LocalCare Damage Protection Cover</div>
                </div>
                <button class="action-btn action-btn-outline voucher-copy-btn" onclick="window.UserDashboard.copyVoucher('SAFETYFIRST')">
                  Copy
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function spinWheel() {
    if (isSpinning) return;
    const btn = document.getElementById('rewardsSpinBtn');
    const disc = document.getElementById('rewardsWheelDisc');
    const status = document.getElementById('wheelSpinStatus');
    if (!disc) return;

    isSpinning = true;
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span>⏳</span> Spinning...';
    }

    const rewards = [
      { name: '100 CareCoins', coins: 100, code: null },
      { name: '₹150 OFF Voucher (SPIN150)', coins: 50, code: 'SPIN150' },
      { name: '50 CareCoins', coins: 50, code: null },
      { name: 'VIP Priority Dispatch Pass', coins: 150, code: null },
      { name: '250 CareCoins JACKPOT!', coins: 250, code: null },
      { name: '20% Mega Deal (SPIN20)', coins: 75, code: 'SPIN20' }
    ];

    const targetIdx = Math.floor(Math.random() * rewards.length);
    const sliceAngle = 360 / rewards.length;
    const totalRotation = 1800 + (360 - (targetIdx * sliceAngle + sliceAngle / 2));

    disc.style.transition = 'transform 4.5s cubic-bezier(0.15, 0.95, 0.35, 1)';
    disc.style.transform = `rotate(${totalRotation}deg)`;

    if (window.SoundFX && typeof window.SoundFX.playClick === 'function') {
      try { window.SoundFX.playClick(); } catch (e) {}
    }

    setTimeout(() => {
      isSpinning = false;
      const won = rewards[targetIdx];
      let coins = parseInt(localStorage.getItem('localcare_carecoins') || '450', 10);
      coins += won.coins;
      localStorage.setItem('localcare_carecoins', coins);
      localStorage.setItem('localcare_last_spin_date', new Date().toISOString().slice(0, 10));

      const coinsDisplay = document.getElementById('rewardsCoinsDisplay');
      if (coinsDisplay) coinsDisplay.textContent = coins;

      if (status) {
        status.innerHTML = `🎉 <strong>Congratulations! You won ${won.name}!</strong>`;
        status.style.color = 'var(--primary)';
      }
      if (btn) {
        btn.innerHTML = '<span>✅</span> Reward Claimed Today';
      }

      if (window.CelebrationEngine && window.CelebrationEngine.celebrate) {
        window.CelebrationEngine.celebrate(`🎁 You won ${won.name}! Added to your CareCoins balance.`);
      } else if (window.LocalCare && typeof window.LocalCare.showToast === 'function') {
        window.LocalCare.showToast(`🎁 You won ${won.name}! Added to your CareCoins balance.`, 'success');
      }

      if (window.UserHistory && typeof window.UserHistory.recordActivity === 'function') {
        window.UserHistory.recordActivity('reward', `Won ${won.name} on Daily CareRewards Spin`, { reward: won.name, coinsAdded: won.coins });
      }

      try { updateOverviewStats(); } catch (e) {}
    }, 4600);
  }

  function copyVoucher(code) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).then(() => {
        if (window.LocalCare && typeof window.LocalCare.showToast === 'function') {
          window.LocalCare.showToast(`Coupon code "${code}" copied to clipboard!`, 'success');
        }
      }).catch(() => fallbackCopy(code));
    } else {
      fallbackCopy(code);
    }
  }

  function fallbackCopy(code) {
    if (window.LocalCare && typeof window.LocalCare.showToast === 'function') {
      window.LocalCare.showToast(`Coupon Code: ${code}`, 'info');
    }
  }

  /* ==========================================================================
     Tax Invoice & GST Receipt Generator
     ========================================================================== */
  function openInvoiceModal(bookingId) {
    const bookings = getBookings();
    const bk = bookings.find(b => b.id === bookingId) || bookings[0] || {
      id: bookingId || 'LC-9281',
      serviceName: 'AC Deep Power Jet Service',
      businessName: 'CoolBreeze Air Conditioners',
      price: 599,
      date: 'Today',
      timeSlot: '2:30 PM - 3:30 PM'
    };

    const user = getUser();
    const invNo = `LC-INV-2026-${(bk.id || '').replace(/\D/g, '') || '91823'}`;
    const baseAmount = Math.round(bk.price / 1.18);
    const gstAmount = Math.round((bk.price - baseAmount) / 2);

    let modal = document.getElementById('invoiceReceiptModal');
    if (!modal) {
      modal = document.createElement('dialog');
      modal.id = 'invoiceReceiptModal';
      modal.className = 'app-dialog invoice-receipt-dialog';
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="dialog-content-wrapper invoice-dialog-wrapper">
        <div class="invoice-paper" id="printableInvoiceContent">
          <!-- Header -->
          <div class="inv-header">
            <div class="inv-brand">
              <span style="font-size: 2rem; color: #ff6800;">📍</span>
              <div>
                <h3 style="margin: 0; font-family: var(--font-heading); font-size: 1.35rem; color: #0f172a;">LocalCare <span style="color: #ff6800;">Tax Invoice</span></h3>
                <small style="color: #64748b; font-size: 0.76rem;">India's #1 Hyperlocal Services Marketplace • GSTIN: 29AABCU9603R1ZM</small>
              </div>
            </div>
            <div class="inv-meta-right">
              <span class="inv-badge-paid">✓ PAID IN FULL</span>
              <div class="inv-no"><strong>Invoice #:</strong> ${invNo}</div>
              <div class="inv-date"><strong>Date:</strong> ${bk.date || 'Today'}</div>
            </div>
          </div>

          <hr class="inv-divider" />

          <!-- Bill To / Service Pro Grid -->
          <div class="inv-parties-grid">
            <div class="inv-party">
              <div class="party-label">BILLED TO (CUSTOMER):</div>
              <div class="party-name"><strong>${escapeHtml(user.name || user.fullName || 'Verified Customer')}</strong></div>
              <div class="party-contact">📱 ${escapeHtml(user.phone || '+91 98451 98765')}</div>
              <div class="party-address">📍 ${escapeHtml(user.locality || user.address || 'Koramangala 4th Block')}, ${escapeHtml(user.city || 'Bengaluru')}, ${escapeHtml(user.state || 'Karnataka')}</div>
            </div>
            <div class="inv-party">
              <div class="party-label">SERVICE PROVIDER:</div>
              <div class="party-name"><strong>${escapeHtml(bk.businessName || 'Verified Pro Partner')}</strong></div>
              <div class="party-contact">🛡️ Police & GST Background Verified</div>
              <div class="party-address">⭐ 4.9 Rating • LocalCare Shield Covered</div>
            </div>
          </div>

          <!-- Line Items Table -->
          <table class="inv-table">
            <thead>
              <tr>
                <th style="text-align: left;">Description</th>
                <th style="text-align: center;">SAC / HSN</th>
                <th style="text-align: center;">Qty</th>
                <th style="text-align: right;">Amount (INR)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>${escapeHtml(bk.serviceName || 'Home Service Appointment')}</strong>
                  <div style="font-size: 0.78rem; color: #64748b;">Slot: ${bk.date} (${bk.timeSlot}) • Booking ID: ${bk.id}</div>
                </td>
                <td style="text-align: center; color: #64748b;">998714</td>
                <td style="text-align: center;">1</td>
                <td style="text-align: right;">₹${baseAmount}</td>
              </tr>
              <tr>
                <td>
                  <strong>LocalCare Shield & Insurance Protection Cover</strong>
                  <div style="font-size: 0.78rem; color: #64748b;">₹10,000 Doorstep Damage Guarantee & Free 30-Day Re-work</div>
                </td>
                <td style="text-align: center; color: #64748b;">999799</td>
                <td style="text-align: center;">1</td>
                <td style="text-align: right;">₹0 (Free)</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td colspan="3" style="text-align: right;">Subtotal (Taxable Value):</td>
                <td style="text-align: right;">₹${baseAmount}</td>
              </tr>
              <tr>
                <td colspan="3" style="text-align: right;">CGST (9%):</td>
                <td style="text-align: right;">₹${gstAmount}</td>
              </tr>
              <tr>
                <td colspan="3" style="text-align: right;">SGST (9%):</td>
                <td style="text-align: right;">₹${gstAmount}</td>
              </tr>
              <tr class="inv-total-row">
                <td colspan="3" style="text-align: right;"><strong>Total Paid (INR):</strong></td>
                <td style="text-align: right;"><strong>₹${bk.price}</strong></td>
              </tr>
            </tfoot>
          </table>

          <!-- Footer Verification -->
          <div class="inv-footer-block">
            <div class="inv-security-qr">
              <svg width="60" height="60" viewBox="0 0 100 100" fill="#0f172a">
                <rect x="10" y="10" width="30" height="30" rx="4" />
                <rect x="60" y="10" width="30" height="30" rx="4" />
                <rect x="10" y="60" width="30" height="30" rx="4" />
                <rect x="20" y="20" width="10" height="10" fill="#ffffff" />
                <rect x="70" y="20" width="10" height="10" fill="#ffffff" />
                <rect x="20" y="70" width="10" height="10" fill="#ffffff" />
                <rect x="50" y="50" width="15" height="15" />
                <rect x="70" y="65" width="20" height="10" />
                <rect x="50" y="75" width="15" height="15" />
              </svg>
              <div>
                <small style="display: block; font-weight: 700; color: #0f172a;">Digitally Verified by LocalCare Security</small>
                <small style="color: #64748b;">This computer-generated tax invoice requires no physical signature.</small>
              </div>
            </div>
            <div class="inv-shield-badge">
              🛡️ ₹10,000 Guarantee Protected
            </div>
          </div>
        </div>

        <div class="inv-actions-bar">
          <button class="action-btn action-btn-primary" onclick="window.print()">
            🖨️ Print / Save as PDF
          </button>
          <button class="action-btn action-btn-outline" onclick="document.getElementById('invoiceReceiptModal').close()">
            ✕ Close
          </button>
        </div>
      </div>
    `;

    modal.showModal();
  }

  function contactProWhatsApp(bookingId) {
    const bookings = getBookings();
    const bk = bookings.find(b => b.id === bookingId) || bookings[0];
    if (!bk) return;
    const phone = (bk.technician && bk.technician.phone) ? bk.technician.phone : '9845012345';
    const cleanPhone = phone.replace(/\D/g, '');
    const text = encodeURIComponent(`Hi ${bk.businessName}, I have an active LocalCare booking (ID: ${bk.id}) for "${bk.serviceName}". Could you share an arrival update?`);
    window.open(`https://wa.me/91${cleanPhone}?text=${text}`, '_blank');

    if (window.LocalCare && typeof window.LocalCare.showToast === 'function') {
      window.LocalCare.showToast(`Connecting with ${bk.businessName} on WhatsApp...`, 'info');
    }
    if (window.UserHistory && typeof window.UserHistory.recordActivity === 'function') {
      window.UserHistory.recordActivity('enquiry', `WhatsApp inquiry for booking ${bk.id} (${bk.serviceName})`, { bookingId: bk.id });
    }
=======
>>>>>>> Stashed changes
  }

  function trackBooking(bookingId) {
    const bookings = getBookings();
    const bk = bookings.find(b => b.id === bookingId);
    if (bk && window.TrackingEngine) {
      document.getElementById('userDashboardDialog')?.close();
      window.TrackingEngine.openTrackingModal(bk);
    }
  }

  return {
    init,
    openTab,
    openDashboard,
    openProfile: () => openTab('profile'),
    openHistory: () => openTab('history'),
    openBookings: () => openTab('bookings'),
    openSaved: () => openTab('saved'),
<<<<<<< Updated upstream
    openRewards: () => openTab('rewards'),
=======
>>>>>>> Stashed changes
    setHistoryFilter,
    deleteHistoryItem,
    clearCurrentHistory,
    refreshHistoryTab,
    trackBooking,
    updateHeaderProfile,
    renderActiveTabContent,
<<<<<<< Updated upstream
    updateOverviewStats,
    openInvoiceModal,
    contactProWhatsApp,
    spinWheel,
    copyVoucher
=======
    updateOverviewStats
>>>>>>> Stashed changes
  };
})();
