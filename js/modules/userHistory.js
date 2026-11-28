/* ==========================================================================
   Local Care - User Activity History Engine
   Automatically records searches, locations, viewed businesses, categories,
   bookings, enquiries, and favourites. Synchronizes securely with backend DB.
   ========================================================================== */

window.UserHistory = (function () {
  'use strict';

  const STORAGE_KEY = 'localcare_user_history';
  let memoryCache = [];

  function init() {
    loadLocalCache();
    if (window.AuthService && window.AuthService.isAuthenticated && window.AuthService.isAuthenticated()) {
      syncWithBackend();
    }
  }

  function loadLocalCache() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      memoryCache = stored ? JSON.parse(stored) : [];
      if (!Array.isArray(memoryCache)) memoryCache = [];
    } catch (e) {
      memoryCache = [];
    }
  }

  function saveLocalCache() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryCache.slice(0, 150)));
    } catch (e) {
      console.warn('[UserHistory] Failed to save local cache:', e);
    }
  }

  function getToken() {
    return localStorage.getItem('localcare_token') || '';
  }

  function getApiUrl(endpoint) {
    if (window.AuthService && typeof window.AuthService.getApiUrl === 'function') {
      return window.AuthService.getApiUrl(endpoint);
    }
    if (window.location.protocol === 'file:' || (window.location.port && window.location.port !== '3000')) {
      return `http://localhost:3000${endpoint}`;
    }
    return endpoint;
  }

  async function syncWithBackend() {
    const token = getToken();
    if (!token) return;

    try {
      const res = await fetch(getApiUrl('/api/user/history'), {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const text = await res.text();
        const data = text ? JSON.parse(text) : null;
        if (data && Array.isArray(data.history)) {
          memoryCache = data.history;
          saveLocalCache();
          refreshHistoryIfOpen();
        }
      }
    } catch (err) {
      console.warn('[UserHistory] Background sync error:', err.message);
    }
  }

  async function recordActivity(type, title, details = {}) {
    if (!title) return;

    // Avoid immediate duplicate logs within 3 seconds
    const now = Date.now();
    const lastItem = memoryCache[0];
    if (lastItem && lastItem.activity_type === type && lastItem.title === title) {
      const diff = now - new Date(lastItem.created_at || lastItem.timestamp || 0).getTime();
      if (diff < 4000) return;
    }

    const tempId = `hist_${now}_${Math.random().toString(36).substring(2, 7)}`;
    const record = {
      id: tempId,
      activity_type: type,
      title: title,
      details: details,
      created_at: new Date().toISOString()
    };

    memoryCache.unshift(record);
    saveLocalCache();
    refreshHistoryIfOpen();

    const token = getToken();
    if (token) {
      try {
        const res = await fetch(getApiUrl('/api/user/history'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            activity_type: type,
            title: title,
            details: details
          })
        });

        if (res.ok) {
          const text = await res.text();
          const resData = text ? JSON.parse(text) : null;
          if (resData && resData.record && resData.record.id) {
            record.id = resData.record.id;
            saveLocalCache();
          }
        }
      } catch (err) {
        console.warn('[UserHistory] Failed to post activity to server:', err.message);
      }
    }
  }

  async function getHistory(typeFilter = 'all') {
    if (memoryCache.length === 0) {
      loadLocalCache();
    }
    if (typeFilter && typeFilter !== 'all') {
      return memoryCache.filter(item => item.activity_type === typeFilter);
    }
    return [...memoryCache];
  }

  async function deleteActivity(id) {
    if (!id) return false;
    memoryCache = memoryCache.filter(item => item.id !== id);
    saveLocalCache();
    refreshHistoryIfOpen();

    const token = getToken();
    if (token) {
      try {
        await fetch(getApiUrl(`/api/user/history/${encodeURIComponent(id)}`), {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
      } catch (err) {
        console.warn('[UserHistory] Delete failed on server:', err.message);
      }
    }
    return true;
  }

  async function clearHistory(typeFilter = 'all') {
    if (typeFilter === 'all') {
      memoryCache = [];
    } else {
      memoryCache = memoryCache.filter(item => item.activity_type !== typeFilter);
    }
    saveLocalCache();
    refreshHistoryIfOpen();

    const token = getToken();
    if (token) {
      try {
        const url = getApiUrl(`/api/user/history${typeFilter !== 'all' ? `?type=${encodeURIComponent(typeFilter)}` : ''}`);
        await fetch(url, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
      } catch (err) {
        console.warn('[UserHistory] Clear failed on server:', err.message);
      }
    }
    return true;
  }

  function refreshHistoryIfOpen() {
    if (window.UserDashboard && typeof window.UserDashboard.refreshHistoryTab === 'function') {
      window.UserDashboard.refreshHistoryTab();
    }
  }

  function formatDateTime(isoString) {
    if (!isoString) return 'Recently';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return 'Recently';

    const now = new Date();
    const diffMs = now - date;
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    let relative = '';
    if (diffSecs < 45) relative = 'Just now';
    else if (diffMins < 60) relative = `${diffMins}m ago`;
    else if (diffHours < 24) relative = `${diffHours}h ago`;
    else if (diffDays === 1) relative = 'Yesterday';
    else if (diffDays < 7) relative = `${diffDays}d ago`;
    else relative = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

    const timeStr = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    const fullDateStr = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

    return {
      relative,
      time: timeStr,
      fullDate: fullDateStr,
      formatted: `${fullDateStr} • ${timeStr}`
    };
  }

  function getActivityIcon(type) {
    switch (type) {
      case 'search': return '🔍';
      case 'location': return '📍';
      case 'view_business': return '👁️';
      case 'category': return '🏷️';
      case 'booking': return '📅';
      case 'enquiry': return '💬';
      case 'favourite': return '❤️';
      default: return '🕒';
    }
  }

  function getActivityBadgeClass(type) {
    switch (type) {
      case 'search': return 'hist-badge-search';
      case 'location': return 'hist-badge-location';
      case 'view_business': return 'hist-badge-view';
      case 'category': return 'hist-badge-category';
      case 'booking': return 'hist-badge-booking';
      case 'enquiry': return 'hist-badge-enquiry';
      case 'favourite': return 'hist-badge-favourite';
      default: return 'hist-badge-general';
    }
  }

  return {
    init,
    recordActivity,
    getHistory,
    deleteActivity,
    clearHistory,
    syncWithBackend,
    formatDateTime,
    getActivityIcon,
    getActivityBadgeClass
  };
})();
