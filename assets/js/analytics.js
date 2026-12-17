(() => {
  "use strict";

  const STORAGE_KEY = "sj_utm_attribution_v1";
  const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

  function readAttribution() {
    const params = new URLSearchParams(window.location.search);
    let stored = {};
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (raw) stored = JSON.parse(raw) || {};
    } catch (_) {
      stored = {};
    }

    let updated = false;
    UTM_KEYS.forEach((key) => {
      const val = params.get(key);
      if (val) {
        stored[key] = val;
        updated = true;
      }
    });

    if (!stored.landing_page) {
      stored.landing_page = window.location.pathname;
      updated = true;
    }

    if (updated) {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
      } catch (_) {
        // Ignore storage restrictions
      }
    }

    return stored;
  }

  function trackEvent(eventName, payload = {}) {
    const attribution = readAttribution();
    const eventData = {
      event: eventName,
      page: window.location.pathname,
      ...attribution,
      ...payload,
      timestamp: new Date().toISOString(),
    };

    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, eventData);
    }
    if (typeof window.plausible === "function") {
      window.plausible(eventName, { props: eventData });
    }
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push(eventData);
    }
    if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
      window.__sjAnalyticsLog = window.__sjAnalyticsLog || [];
      window.__sjAnalyticsLog.push(eventData);
    }
  }

  window.sjTrack = trackEvent;
  window.sjGetAttribution = readAttribution;

  document.addEventListener("DOMContentLoaded", () => {
    const attribution = readAttribution();

    // Populate hidden campaign attribution inputs on any enquiry form
    document.querySelectorAll("form[data-track-form]").forEach((form) => {
      ["utm_source", "utm_medium", "utm_campaign", "landing_page"].forEach((field) => {
        const input = form.querySelector(`input[name="${field}"]`);
        if (input && attribution[field]) {
          input.value = attribution[field];
        }
      });
    });

    // Click tracking via explicit data-track attributes
    document.querySelectorAll("[data-track]").forEach((el) => {
      el.addEventListener("click", () => {
        const name = el.getAttribute("data-track");
        const label = el.getAttribute("data-track-label") || el.textContent.trim().slice(0, 80);
        trackEvent(name, { label });
      });
    });

    trackEvent("page_view", { title: document.title });
  });
})();
