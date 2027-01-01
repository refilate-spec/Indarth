/* File: js/categories.js */

import { resolveDataUrl, isSafeExternalUrl } from "./config.js";
import { buildRouteUrl, sanitizeSlug, sanitizeId } from "./router.js";

const memoryCache = new Map();

async function fetchJsonSafe(fileName) {
  if (memoryCache.has(fileName)) {
    return memoryCache.get(fileName);
  }

  const url = resolveDataUrl(fileName);
  const response = await fetch(url, { cache: "default" });
  if (!response.ok) {
    throw new Error(`Failed to load ${fileName} (HTTP ${response.status})`);
  }

  const data = await response.json();
  memoryCache.set(fileName, data);
  return data;
}

export function normalizeCategoryRecord(raw, index = 0) {
  if (!raw || typeof raw !== "object") return null;

  const id = sanitizeId(String(raw.id || raw.slug || `cat-${index}`));
  const slug = sanitizeSlug(String(raw.slug || raw.id || "")) || id;
  const name = typeof raw.name === "string" && raw.name.trim() ? raw.name.trim() : "";
  if (!id || !name) return null;

  const domain = raw.domain === "digital" || raw.domain === "financial" ? raw.domain : "general";
  const description = typeof raw.description === "string" ? raw.description.trim() : "";
  const icon = typeof raw.icon === "string" && /^[a-z0-9-]{1,40}$/i.test(raw.icon.trim()) ? raw.icon.trim() : "layers";
  const count = Number.isFinite(Number(raw.count)) ? Math.max(0, Math.floor(Number(raw.count))) : null;

  return Object.freeze({
    id,
    slug,
    name,
    domain,
    description,
    icon,
    count,
    isDemo: Boolean(raw.isDemo)
  });
}

export async function loadCategories() {
  const payload = await fetchJsonSafe("categories.json");
  const rawList = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.categories)
      ? payload.categories
      : [];

  return rawList
    .map((item, idx) => normalizeCategoryRecord(item, idx))
    .filter(Boolean);
}

export async function loadSubcategories() {
  try {
    const payload = await fetchJsonSafe("subcategories.json");
    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.subcategories)
        ? payload.subcategories
        : [];

    return rawList
      .filter((item) => item && typeof item === "object")
      .map((item, idx) => ({
        id: sanitizeId(String(item.id || `sub-${idx}`)),
        slug: sanitizeSlug(String(item.slug || item.id || "")),
        categorySlug: sanitizeSlug(String(item.categorySlug || item.categoryId || "")),
        name: typeof item.name === "string" ? item.name.trim() : "",
        description: typeof item.description === "string" ? item.description.trim() : "",
        isDemo: Boolean(item.isDemo)
      }))
      .filter((item) => item.id && item.name);
  } catch {
    return [];
  }
}

export function findCategoryByIdentifier(categories, identifier) {
  const cleanSlug = sanitizeSlug(identifier || "");
  const cleanId = sanitizeId(identifier || "");
  if (!cleanSlug && !cleanId) return null;

  return (
    categories.find(
      (cat) =>
        (cleanSlug && (cat.slug === cleanSlug || cat.id.toLowerCase() === cleanSlug)) ||
        (cleanId && cat.id === cleanId)
    ) || null
  );
}

export function createStateElement({ variant = "empty", title = "", message = "", actionLabel = "", actionHref = "" }) {
  const box = document.createElement("div");
  box.className = `state-box state-box--${variant}`;
  box.setAttribute("role", variant === "error" ? "alert" : "status");

  if (variant === "loading") {
    box.setAttribute("aria-busy", "true");
  }

  if (title) {
    const heading = document.createElement("h3");
    heading.className = "state-title";
    heading.textContent = title;
    box.appendChild(heading);
  }

  if (message) {
    const text = document.createElement("p");
    text.textContent = message;
    box.appendChild(text);
  }

  if (actionLabel && actionHref && isSafeExternalUrl(actionHref) || (actionLabel && actionHref && actionHref.startsWith("."))) {
    const link = document.createElement("a");
    link.className = "btn btn-secondary btn-sm";
    link.href = actionHref;
    link.textContent = actionLabel;
    box.appendChild(link);
  }

  return box;
}

export function renderCategoryCards(container, categories, { domainFilter = "" } = {}) {
  if (!container) return;
  container.replaceChildren();

  const filtered = domainFilter
    ? categories.filter((c) => c.domain === domainFilter)
    : categories;

  if (!filtered.length) {
    container.appendChild(
      createStateElement({
        variant: "empty",
        title: "No categories available",
        message: "No matching categories were found for this view."
      })
    );
    return;
  }

  const fragment = document.createDocumentFragment();

  filtered.forEach((cat) => {
    const card = document.createElement("article");
    card.className = "collection-card";
    card.dataset.categorySlug = cat.slug;

    const topRow = document.createElement("div");
    topRow.className = "flex items-center justify-between gap-2 mb-2";

    const domainBadge = document.createElement("span");
    domainBadge.className = `badge ${cat.domain === "financial" ? "badge-emerald" : "badge-neutral"}`;
    domainBadge.textContent = cat.domain === "financial" ? "Financial" : cat.domain === "digital" ? "Digital" : "General";
    topRow.appendChild(domainBadge);

    if (cat.isDemo) {
      const demoBadge = document.createElement("span");
      demoBadge.className = "badge badge-demo";
      demoBadge.textContent = "Demo";
      topRow.appendChild(demoBadge);
    }

    const title = document.createElement("h3");
    title.className = "h4 mb-2";
    const titleLink = document.createElement("a");
    titleLink.href = buildRouteUrl("category", { slug: cat.slug });
    titleLink.textContent = cat.name;
    title.appendChild(titleLink);

    const desc = document.createElement("p");
    desc.className = "text-sm text-secondary mb-4";
    desc.textContent = cat.description || "Explore curated opportunities in this category.";

    const footer = document.createElement("div");
    footer.className = "flex items-center justify-between gap-2";

    const meta = document.createElement("span");
    meta.className = "text-xs text-muted tabular-nums";
    meta.textContent = cat.count !== null ? `${cat.count} listings` : "Directory";

    const cta = document.createElement("a");
    cta.className = "btn btn-secondary btn-sm";
    cta.href = buildRouteUrl("category", { slug: cat.slug });
    cta.textContent = "Browse";

    footer.append(meta, cta);
    card.append(topRow, title, desc, footer);
    fragment.appendChild(card);
  });

  container.appendChild(fragment);
}

export function renderCategoryNavigation(container, categories, activeSlug = "") {
  if (!container) return;
  container.replaceChildren();

  const cleanActive = sanitizeSlug(activeSlug || "");
  const fragment = document.createDocumentFragment();

  const allLink = document.createElement("a");
  allLink.className = "chip";
  allLink.href = buildRouteUrl("categories");
  allLink.textContent = "All Categories";
  if (!cleanActive) {
    allLink.setAttribute("aria-current", "page");
  }
  fragment.appendChild(allLink);

  categories.forEach((cat) => {
    const link = document.createElement("a");
    link.className = "chip";
    link.href = buildRouteUrl("category", { slug: cat.slug });
    link.textContent = cat.name;
    if (cleanActive && cat.slug === cleanActive) {
      link.setAttribute("aria-current", "page");
    }
    fragment.appendChild(link);
  });

  container.appendChild(fragment);
}
