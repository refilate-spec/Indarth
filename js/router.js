/* File: js/router.js */

import { APP_CONFIG, resolveAppUrl } from "./config.js";

const SAFE_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i;
const SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]{1,80}$/;

export function sanitizeSlug(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim().toLowerCase();
  return SAFE_SLUG_PATTERN.test(trimmed) ? trimmed : "";
}

export function sanitizeId(value) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return SAFE_ID_PATTERN.test(trimmed) ? trimmed : "";
}

export function sanitizeQuery(value) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, 120).replace(/[<>]/g, "");
}

export function readQueryParams(search = typeof window !== "undefined" ? window.location.search : "") {
  const params = new URLSearchParams(search || "");
  return Object.freeze({
    slug: sanitizeSlug(params.get("slug") || ""),
    id: sanitizeId(params.get("id") || ""),
    q: sanitizeQuery(params.get("q") || ""),
    category: sanitizeSlug(params.get("category") || ""),
    provider: sanitizeSlug(params.get("provider") || ""),
    collection: sanitizeSlug(params.get("collection") || ""),
    sort: sanitizeSlug(params.get("sort") || "")
  });
}

export function buildRouteUrl(routeKey, params = {}) {
  const target = APP_CONFIG.routes[routeKey] || APP_CONFIG.routes.home;
  const baseUrl = resolveAppUrl(target);
  const query = new URLSearchParams();

  if (params.slug && sanitizeSlug(params.slug)) {
    query.set("slug", sanitizeSlug(params.slug));
  }
  if (params.id && sanitizeId(params.id)) {
    query.set("id", sanitizeId(params.id));
  }
  if (params.q && sanitizeQuery(params.q)) {
    query.set("q", sanitizeQuery(params.q));
  }
  if (params.category && sanitizeSlug(params.category)) {
    query.set("category", sanitizeSlug(params.category));
  }
  if (params.provider && sanitizeSlug(params.provider)) {
    query.set("provider", sanitizeSlug(params.provider));
  }
  if (params.collection && sanitizeSlug(params.collection)) {
    query.set("collection", sanitizeSlug(params.collection));
  }
  if (params.sort && sanitizeSlug(params.sort)) {
    query.set("sort", sanitizeSlug(params.sort));
  }

  const serialized = query.toString();
  return serialized ? `${baseUrl}?${serialized}` : baseUrl;
}

export function navigateToRoute(routeKey, params = {}, { replace = false } = {}) {
  if (typeof window === "undefined") return;
  const url = buildRouteUrl(routeKey, params);
  if (replace) {
    window.location.replace(url);
  } else {
    window.location.assign(url);
  }
}

export function resolveActiveNavigation(root = typeof document !== "undefined" ? document : null) {
  if (!root || typeof window === "undefined") return;

  const currentPath = window.location.pathname.replace(/\\/g, "/");
  const currentFile = currentPath.split("/").pop() || "index.html";
  const links = root.querySelectorAll("nav a[href], header a[href]");

  links.forEach((link) => {
    const href = link.getAttribute("href") || "";
    const cleanHref = href.split("?")[0].split("#")[0];
    const targetFile = cleanHref.split("/").pop() || "index.html";
    const isMatch = targetFile === currentFile;

    if (isMatch) {
      link.setAttribute("aria-current", "page");
      link.dataset.active = "true";
    } else {
      link.removeAttribute("aria-current");
      delete link.dataset.active;
    }
  });
}
