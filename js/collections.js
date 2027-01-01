/* File: js/collections.js */

import { resolveDataUrl, isSafeExternalUrl } from "./config.js";
import { buildRouteUrl, sanitizeSlug, sanitizeId } from "./router.js";
import { createStateElement } from "./categories.js";

const collectionsCache = new Map();

async function fetchCollectionsJson(fileName) {
  if (collectionsCache.has(fileName)) {
    return collectionsCache.get(fileName);
  }

  const url = resolveDataUrl(fileName);
  const response = await fetch(url, { cache: "default" });
  if (!response.ok) {
    throw new Error(`Failed to load ${fileName} (HTTP ${response.status})`);
  }

  const data = await response.json();
  collectionsCache.set(fileName, data);
  return data;
}

export function normalizeCollectionRecord(raw, index = 0) {
  if (!raw || typeof raw !== "object") return null;

  const id = sanitizeId(String(raw.id || raw.slug || `col-${index}`));
  const slug = sanitizeSlug(String(raw.slug || raw.id || "")) || id;
  const title = typeof raw.title === "string" && raw.title.trim()
    ? raw.title.trim()
    : (typeof raw.name === "string" && raw.name.trim() ? raw.name.trim() : "");
  if (!id || !title) return null;

  const summary = typeof raw.summary === "string"
    ? raw.summary.trim()
    : (typeof raw.description === "string" ? raw.description.trim() : "");
  const badge = typeof raw.badge === "string" && raw.badge.trim() ? raw.badge.trim() : "Curated Group";
  const featured = Boolean(raw.featured);
  const isDemo = Boolean(raw.isDemo);

  const productSlugs = Array.isArray(raw.productSlugs)
    ? raw.productSlugs.map((s) => sanitizeSlug(String(s))).filter(Boolean)
    : Array.isArray(raw.products)
      ? raw.products.map((s) => sanitizeSlug(String(s))).filter(Boolean)
      : [];

  const ctaLabel = typeof raw.ctaLabel === "string" && raw.ctaLabel.trim() ? raw.ctaLabel.trim() : "Explore Collection";
  const rawCtaUrl = typeof raw.ctaUrl === "string" ? raw.ctaUrl.trim() : "";
  const ctaUrl = rawCtaUrl && (isSafeExternalUrl(rawCtaUrl) || rawCtaUrl.startsWith("./") || rawCtaUrl.startsWith("../"))
    ? rawCtaUrl
    : buildRouteUrl("products", { collection: slug });

  return Object.freeze({
    id,
    slug,
    title,
    summary,
    badge,
    featured,
    isDemo,
    productSlugs,
    ctaLabel,
    ctaUrl
  });
}

export async function loadCollections() {
  const payload = await fetchCollectionsJson("collections.json");
  const rawList = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.collections)
      ? payload.collections
      : [];

  return rawList
    .map((item, idx) => normalizeCollectionRecord(item, idx))
    .filter(Boolean);
}

export function findCollectionByIdentifier(collections, identifier) {
  const cleanSlug = sanitizeSlug(identifier || "");
  const cleanId = sanitizeId(identifier || "");
  if (!cleanSlug && !cleanId) return null;

  return (
    collections.find(
      (col) =>
        (cleanSlug && (col.slug === cleanSlug || col.id.toLowerCase() === cleanSlug)) ||
        (cleanId && col.id === cleanId)
    ) || null
  );
}

export function resolveCollectionProducts(collection, products = []) {
  if (!collection || !Array.isArray(products)) return [];
  if (!collection.productSlugs.length) return [];

  const slugSet = new Set(collection.productSlugs);
  return products.filter((item) => {
    const itemSlug = sanitizeSlug(String(item?.slug || item?.id || ""));
    return itemSlug && slugSet.has(itemSlug);
  });
}

export function renderCollectionCards(container, collections, { featuredOnly = false } = {}) {
  if (!container) return;
  container.replaceChildren();

  const items = featuredOnly ? collections.filter((c) => c.featured) : collections;

  if (!items.length) {
    container.appendChild(
      createStateElement({
        variant: "empty",
        title: "No collections available",
        message: "No curated collections are currently configured."
      })
    );
    return;
  }

  const fragment = document.createDocumentFragment();

  items.forEach((col) => {
    const card = document.createElement("article");
    card.className = "collection-card";
    card.dataset.collectionSlug = col.slug;

    const top = document.createElement("div");
    top.className = "flex items-center justify-between gap-2 mb-2";

    const badge = document.createElement("span");
    badge.className = "badge badge-emerald";
    badge.textContent = col.badge;
    top.appendChild(badge);

    if (col.isDemo) {
      const demo = document.createElement("span");
      demo.className = "badge badge-demo";
      demo.textContent = "Demo";
      top.appendChild(demo);
    }

    const title = document.createElement("h3");
    title.className = "h4 mb-2";
    const titleLink = document.createElement("a");
    titleLink.href = buildRouteUrl("collections", { collection: col.slug });
    titleLink.textContent = col.title;
    title.appendChild(titleLink);

    const summary = document.createElement("p");
    summary.className = "text-sm text-secondary mb-4";
    summary.textContent = col.summary || "Curated group of digital and financial opportunities.";

    const footer = document.createElement("div");
    footer.className = "flex items-center justify-between gap-2";

    const count = document.createElement("span");
    count.className = "text-xs text-muted tabular-nums";
    count.textContent = `${col.productSlugs.length} items`;

    const link = document.createElement("a");
    link.className = "btn btn-secondary btn-sm";
    link.href = col.ctaUrl;
    link.textContent = col.ctaLabel;

    footer.append(count, link);
    card.append(top, title, summary, footer);
    fragment.appendChild(card);
  });

  container.appendChild(fragment);
}
