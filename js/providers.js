/* File: js/providers.js */

import { resolveDataUrl, isSafeExternalUrl } from "./config.js";
import { buildRouteUrl, sanitizeSlug, sanitizeId } from "./router.js";
import { createStateElement } from "./categories.js";

const providerCache = new Map();

async function fetchJsonSafe(fileName) {
  if (providerCache.has(fileName)) {
    return providerCache.get(fileName);
  }

  const url = resolveDataUrl(fileName);
  const response = await fetch(url, { cache: "default" });
  if (!response.ok) {
    throw new Error(`Failed to load ${fileName} (HTTP ${response.status})`);
  }

  const data = await response.json();
  providerCache.set(fileName, data);
  return data;
}

export function normalizeProviderRecord(raw, index = 0) {
  if (!raw || typeof raw !== "object") return null;

  const id = sanitizeId(String(raw.id || raw.slug || `provider-${index}`));
  const slug = sanitizeSlug(String(raw.slug || raw.id || "")) || id;
  const name = typeof raw.name === "string" && raw.name.trim() ? raw.name.trim() : "";
  if (!id || !name) return null;

  const website = typeof raw.website === "string" && isSafeExternalUrl(raw.website) ? raw.website.trim() : "";
  const type = typeof raw.type === "string" && raw.type.trim() ? raw.type.trim() : "Marketplace Provider";
  const summary = typeof raw.summary === "string" ? raw.summary.trim() : (typeof raw.description === "string" ? raw.description.trim() : "");
  const disclosures = typeof raw.disclosures === "string" ? raw.disclosures.trim() : "";
  const categories = Array.isArray(raw.categories)
    ? raw.categories.map((c) => sanitizeSlug(String(c))).filter(Boolean)
    : [];

  return Object.freeze({
    id,
    slug,
    name,
    type,
    summary,
    website,
    disclosures,
    categories,
    isDemo: Boolean(raw.isDemo)
  });
}

export async function loadProviders() {
  const payload = await fetchJsonSafe("providers.json");
  const rawList = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.providers)
      ? payload.providers
      : [];

  return rawList
    .map((item, idx) => normalizeProviderRecord(item, idx))
    .filter(Boolean);
}

export function findProviderByIdentifier(providers, identifier) {
  const cleanSlug = sanitizeSlug(identifier || "");
  const cleanId = sanitizeId(identifier || "");
  if (!cleanSlug && !cleanId) return null;

  return (
    providers.find(
      (provider) =>
        (cleanSlug && (provider.slug === cleanSlug || provider.id.toLowerCase() === cleanSlug)) ||
        (cleanId && provider.id === cleanId)
    ) || null
  );
}

export function renderProviderList(container, providers) {
  if (!container) return;
  container.replaceChildren();

  if (!providers.length) {
    container.appendChild(
      createStateElement({
        variant: "empty",
        title: "No providers available",
        message: "No providers matched the current directory filter."
      })
    );
    return;
  }

  const fragment = document.createDocumentFragment();

  providers.forEach((provider) => {
    const card = document.createElement("article");
    card.className = "provider-card";
    card.dataset.providerSlug = provider.slug;

    const top = document.createElement("div");
    top.className = "flex items-center justify-between gap-2 mb-2";

    const badge = document.createElement("span");
    badge.className = "badge badge-neutral";
    badge.textContent = provider.type;
    top.appendChild(badge);

    if (provider.isDemo) {
      const demo = document.createElement("span");
      demo.className = "badge badge-demo";
      demo.textContent = "Demo";
      top.appendChild(demo);
    }

    const title = document.createElement("h3");
    title.className = "h4 mb-2";
    const link = document.createElement("a");
    link.href = buildRouteUrl("provider", { slug: provider.slug });
    link.textContent = provider.name;
    title.appendChild(link);

    const summary = document.createElement("p");
    summary.className = "text-sm text-secondary mb-4";
    summary.textContent = provider.summary || "Provider profile available for static discovery.";

    const actions = document.createElement("div");
    actions.className = "flex flex-wrap items-center gap-2";

    const detailLink = document.createElement("a");
    detailLink.className = "btn btn-secondary btn-sm";
    detailLink.href = buildRouteUrl("provider", { slug: provider.slug });
    detailLink.textContent = "View Profile";
    actions.appendChild(detailLink);

    if (provider.website) {
      const extLink = document.createElement("a");
      extLink.className = "btn btn-ghost btn-sm";
      extLink.href = provider.website;
      extLink.target = "_blank";
      extLink.rel = "noopener noreferrer nofollow";
      extLink.textContent = "Official Site";
      actions.appendChild(extLink);
    }

    card.append(top, title, summary, actions);
    fragment.appendChild(card);
  });

  container.appendChild(fragment);
}

export function renderProviderDetail(container, provider, { onRetry = null } = {}) {
  if (!container) return;
  container.replaceChildren();

  if (!provider) {
    const errBox = createStateElement({
      variant: "error",
      title: "Provider not found",
      message: "The requested provider ID or slug is invalid or does not exist in the directory.",
      actionLabel: "Back to Providers",
      actionHref: buildRouteUrl("providers")
    });

    if (typeof onRetry === "function") {
      const retryBtn = document.createElement("button");
      retryBtn.type = "button";
      retryBtn.className = "btn btn-secondary btn-sm";
      retryBtn.textContent = "Reload Directory";
      retryBtn.addEventListener("click", onRetry);
      errBox.appendChild(retryBtn);
    }

    container.appendChild(errBox);
    return;
  }

  const panel = document.createElement("section");
  panel.className = "detail-panel";

  const header = document.createElement("div");
  header.className = "provider-header";

  const titleGroup = document.createElement("div");
  const eyebrow = document.createElement("div");
  eyebrow.className = "eyebrow mb-1";
  eyebrow.textContent = provider.type;

  const title = document.createElement("h1");
  title.className = "h2 mb-0";
  title.textContent = provider.name;

  titleGroup.append(eyebrow, title);
  header.appendChild(titleGroup);

  const badgeGroup = document.createElement("div");
  badgeGroup.className = "flex flex-wrap gap-2";

  if (provider.isDemo) {
    const demoBadge = document.createElement("span");
    demoBadge.className = "badge badge-demo";
    demoBadge.textContent = "Demo Entry";
    badgeGroup.appendChild(demoBadge);
  }

  if (provider.website) {
    const ext = document.createElement("a");
    ext.className = "btn btn-primary btn-sm";
    ext.href = provider.website;
    ext.target = "_blank";
    ext.rel = "noopener noreferrer nofollow";
    ext.textContent = "Visit Provider";
    badgeGroup.appendChild(ext);
  }

  header.appendChild(badgeGroup);

  const summary = document.createElement("p");
  summary.className = "lead mb-4";
  summary.textContent = provider.summary || "Static directory record for this provider.";

  const metaList = document.createElement("dl");
  metaList.className = "detail-meta-list";

  const idItem = document.createElement("div");
  idItem.className = "detail-meta-item";
  const idLabel = document.createElement("dt");
  idLabel.className = "detail-meta-label";
  idLabel.textContent = "Identifier";
  const idVal = document.createElement("dd");
  idVal.className = "detail-meta-value font-mono";
  idVal.textContent = provider.slug;
  idItem.append(idLabel, idVal);

  const catItem = document.createElement("div");
  catItem.className = "detail-meta-item";
  const catLabel = document.createElement("dt");
  catLabel.className = "detail-meta-label";
  catLabel.textContent = "Categories";
  const catVal = document.createElement("dd");
  catVal.className = "detail-meta-value";
  catVal.textContent = provider.categories.length ? provider.categories.join(", ") : "General";
  catItem.append(catLabel, catVal);

  metaList.append(idItem, catItem);

  panel.append(header, summary, metaList);

  if (provider.disclosures) {
    const disc = document.createElement("div");
    disc.className = "notice notice-warn mt-4";
    disc.textContent = provider.disclosures;
    panel.appendChild(disc);
  }

  container.appendChild(panel);
}
