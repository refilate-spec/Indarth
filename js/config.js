/* File: js/config.js */

export const APP_CONFIG = Object.freeze({
  appName: "INDARTH",
  tagline: "Discover More. Explore Better. Get More.",
  positioning: "A Smarter Way to Discover Digital & Financial Opportunities.",
  schemaVersion: "1.0.0",
  environment: Object.freeze({
    isLocalhost:
      typeof window !== "undefined" &&
      (window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        window.location.hostname === "[::1]"),
    protocol: typeof window !== "undefined" ? window.location.protocol : "https:",
    origin: typeof window !== "undefined" ? window.location.origin : ""
  }),
  features: Object.freeze({
    comparisonEnabled: false,
    discoveryAssistant: true,
    priceWatch: true,
    localAnalytics: true,
    adsEnabled: true,
    maxInContentAds: 2,
    popupFirstDelayMs: 20000,
    popupRepeatIntervalMs: 1800000
  }),
  cache: Object.freeze({
    jsonCacheEnabled: true,
    analyticsMaxEvents: 500,
    storageKeyPrefix: "indarth_"
  }),
  disclosures: Object.freeze({
    assistant: "Rule-based Discovery Assistant — Not an LLM or live AI service.",
    priceWatch: "Target Price Watch — Browser-local tracking, not real-time price monitoring.",
    analytics: "Local Analytics — Stored only in this browser.",
    financial: "INDARTH is a discovery and promotional marketplace, not a bank, lender, insurer, or financial adviser."
  }),
  routes: Object.freeze({
    home: "index.html",
    products: "pages/products.html",
    product: "pages/product.html",
    financial: "pages/financial.html",
    digital: "pages/digital.html",
    categories: "pages/categories.html",
    category: "pages/category.html",
    providers: "pages/providers.html",
    provider: "pages/provider.html",
    collections: "pages/collections.html",
    offers: "pages/offers.html",
    search: "pages/search.html",
    wishlist: "pages/wishlist.html",
    recentlyViewed: "pages/recently-viewed.html",
    about: "pages/about.html",
    contact: "pages/contact.html",
    faq: "pages/faq.html",
    privacy: "pages/privacy.html",
    terms: "pages/terms.html",
    affiliateDisclosure: "pages/affiliate-disclosure.html",
    financialDisclaimer: "pages/financial-disclaimer.html"
  }),
  allowedProtocols: Object.freeze(["http:", "https:"])
});

export function detectBasePath(pathname = typeof window !== "undefined" ? window.location.pathname : "/") {
  const normalized = String(pathname || "/").replace(/\\/g, "/");
  const pagesMarker = "/pages/";
  const markerIndex = normalized.indexOf(pagesMarker);

  if (markerIndex !== -1) {
    const prefix = normalized.slice(0, markerIndex);
    return prefix ? `${prefix}/` : "/";
  }

  const lastSlash = normalized.lastIndexOf("/");
  if (lastSlash <= 0) {
    return "/";
  }

  return normalized.slice(0, lastSlash + 1);
}

export function getRelativeRootPrefix(pathname = typeof window !== "undefined" ? window.location.pathname : "/") {
  const normalized = String(pathname || "/").replace(/\\/g, "/");
  return normalized.includes("/pages/") ? "../" : "./";
}

export function resolveAppUrl(relativePath = "") {
  const cleanPath = String(relativePath || "").replace(/^\/+/, "");
  const prefix = getRelativeRootPrefix();
  return `${prefix}${cleanPath}`;
}

export function resolveDataUrl(fileName = "") {
  const cleanFile = String(fileName || "").replace(/^\/+/, "");
  return resolveAppUrl(`data/${cleanFile}`);
}

export function isSafeExternalUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    return false;
  }

  try {
    const base = typeof window !== "undefined" ? window.location.origin : "https://example.invalid";
    const parsed = new URL(rawUrl.trim(), base);
    return APP_CONFIG.allowedProtocols.includes(parsed.protocol);
  } catch {
    return false;
  }
}
