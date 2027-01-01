/* File: js/utilities.js */

import { isSafeExternalUrl } from "./config.js";
import { sanitizeSlug, sanitizeId, sanitizeQuery } from "./router.js";

export function debounce(fn, waitMs = 200) {
  let timerId = null;
  const delay = Math.max(0, Number(waitMs) || 0);

  return function debounced(...args) {
    if (timerId !== null) {
      clearTimeout(timerId);
    }
    timerId = setTimeout(() => {
      timerId = null;
      fn.apply(this, args);
    }, delay);
  };
}

export function throttle(fn, limitMs = 200) {
  let inThrottle = false;
  let queuedArgs = null;
  let queuedThis = null;
  const interval = Math.max(0, Number(limitMs) || 0);

  return function throttled(...args) {
    if (!inThrottle) {
      inThrottle = true;
      fn.apply(this, args);
      setTimeout(() => {
        inThrottle = false;
        if (queuedArgs) {
          const nextArgs = queuedArgs;
          const nextThis = queuedThis;
          queuedArgs = null;
          queuedThis = null;
          fn.apply(nextThis, nextArgs);
        }
      }, interval);
    } else {
      queuedArgs = args;
      queuedThis = this;
    }
  };
}

export function slugify(input) {
  if (typeof input !== "string") return "";
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatDate(value, locale = "en-IN") {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  try {
    return new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "short",
      day: "2-digit"
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function formatCurrency(amount, currency = "INR", locale = "en-IN") {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return "";

  const cleanCurrency = /^[A-Z]{3}$/.test(String(currency || "").toUpperCase())
    ? String(currency).toUpperCase()
    : "INR";

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: cleanCurrency,
      maximumFractionDigits: numeric % 1 === 0 ? 0 : 2
    }).format(numeric);
  } catch {
    return `${cleanCurrency} ${numeric.toFixed(2)}`;
  }
}

export async function copyToClipboard(text) {
  const value = String(text ?? "");
  if (!value) return false;

  if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall through to executive/textarea fallback
    }
  }

  if (typeof document === "undefined") return false;
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    textarea.remove();
  }
}

export function validateSafeUrl(rawUrl, { allowRelative = false } = {}) {
  if (typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  if (isSafeExternalUrl(trimmed)) {
    return trimmed;
  }

  if (allowRelative && (trimmed.startsWith("./") || trimmed.startsWith("../"))) {
    if (!trimmed.includes("//") && !/[<>]/.test(trimmed)) {
      return trimmed;
    }
  }

  return "";
}

export function validateQueryParams(rawObj = {}) {
  if (!rawObj || typeof rawObj !== "object") {
    return { slug: "", id: "", q: "", category: "" };
  }

  return {
    slug: sanitizeSlug(rawObj.slug || ""),
    id: sanitizeId(rawObj.id || ""),
    q: sanitizeQuery(rawObj.q || ""),
    category: sanitizeSlug(rawObj.category || "")
  };
}

export function clearChildren(element) {
  if (element && typeof element.replaceChildren === "function") {
    element.replaceChildren();
  }
}

export function createElementWithText(tag, text = "", className = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== "") el.textContent = String(text);
  return el;
}
