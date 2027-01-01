/* File: js/analytics.js */

import { APP_CONFIG } from "./config.js";

export const ANALYTICS_DISCLOSURE = "Local Analytics — Stored only in this browser.";

const STORAGE_KEY = `${APP_CONFIG.cache.storageKeyPrefix}local_analytics_events_v1`;
const MAX_EVENTS = Math.max(50, Math.min(2000, Number(APP_CONFIG.cache.analyticsMaxEvents) || 500));

let memoryFallbackBuffer = [];
let storageAvailable = true;

function sanitizeLabel(value, maxLen = 120) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen).replace(/[<>]/g, "");
}

function sanitizeMeta(meta = {}) {
  if (!meta || typeof meta !== "object") return {};
  const safe = {};
  const keys = Object.keys(meta).slice(0, 12);

  for (const key of keys) {
    const cleanKey = sanitizeLabel(key, 40);
    if (!cleanKey) continue;
    const val = meta[key];
    if (typeof val === "string") {
      safe[cleanKey] = sanitizeLabel(val, 140);
    } else if (typeof val === "number" && Number.isFinite(val)) {
      safe[cleanKey] = val;
    } else if (typeof val === "boolean") {
      safe[cleanKey] = val;
    }
  }
  return safe;
}

function readBufferFromStorage() {
  if (!storageAvailable || typeof window === "undefined" || !window.localStorage) {
    return memoryFallbackBuffer.slice(-MAX_EVENTS);
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(-MAX_EVENTS);
  } catch {
    storageAvailable = false;
    return memoryFallbackBuffer.slice(-MAX_EVENTS);
  }
}

function writeBufferToStorage(events) {
  const ring = events.slice(-MAX_EVENTS);
  memoryFallbackBuffer = ring;

  if (!storageAvailable || typeof window === "undefined" || !window.localStorage) {
    return false;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ring));
    return true;
  } catch {
    storageAvailable = false;
    return false;
  }
}

export function trackEvent(category, action, meta = {}) {
  if (!APP_CONFIG.features.localAnalytics) return null;

  const event = Object.freeze({
    id: `evt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    category: sanitizeLabel(category || "general", 40) || "general",
    action: sanitizeLabel(action || "event", 60) || "event",
    path: typeof window !== "undefined" ? sanitizeLabel(window.location.pathname, 120) : "",
    meta: sanitizeMeta(meta),
    storageScope: "browser-local-only"
  });

  const current = readBufferFromStorage();
  current.push(event);
  writeBufferToStorage(current);
  return event;
}

export function trackPageView(pageName = "", meta = {}) {
  const resolvedName = sanitizeLabel(
    pageName || (typeof document !== "undefined" ? document.title : ""),
    100
  );
  return trackEvent("page_view", "view", {
    page: resolvedName,
    ...meta
  });
}

export function trackProductInteraction(action, productSlug = "", meta = {}) {
  return trackEvent("product", action || "interaction", {
    slug: sanitizeLabel(productSlug, 80),
    ...meta
  });
}

export function trackSearchInteraction(query = "", resultCount = 0, meta = {}) {
  return trackEvent("search", "query", {
    query: sanitizeLabel(query, 100),
    resultCount: Number.isFinite(Number(resultCount)) ? Math.max(0, Math.floor(Number(resultCount))) : 0,
    ...meta
  });
}

export function trackAdInteraction(action, slotId = "", creativeId = "", meta = {}) {
  return trackEvent("ad", action || "impression", {
    slotId: sanitizeLabel(slotId, 60),
    creativeId: sanitizeLabel(creativeId, 60),
    ...meta
  });
}

export function getAnalyticsEvents() {
  return readBufferFromStorage();
}

export function exportAnalyticsJson() {
  const events = readBufferFromStorage();
  return JSON.stringify(
    {
      app: APP_CONFIG.appName,
      disclosure: ANALYTICS_DISCLOSURE,
      exportedAt: new Date().toISOString(),
      maxEvents: MAX_EVENTS,
      count: events.length,
      events
    },
    null,
    2
  );
}

export function clearAnalytics() {
  memoryFallbackBuffer = [];
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch {
      return false;
    }
  }
  return true;
}

export function renderAnalyticsDisclosure(container) {
  if (!container) return;
  container.replaceChildren();

  const bar = document.createElement("div");
  bar.className = "disclosure-bar";

  const badge = document.createElement("span");
  badge.className = "badge badge-emerald";
  badge.textContent = "Privacy-First";

  const text = document.createElement("span");
  text.textContent = ANALYTICS_DISCLOSURE;

  bar.append(badge, text);
  container.appendChild(bar);
}
