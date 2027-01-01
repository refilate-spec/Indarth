/* File: js/seo.js */

import { APP_CONFIG, detectBasePath, isSafeExternalUrl } from "./config.js";
import { sanitizeSlug, sanitizeQuery } from "./router.js";

const JSON_LD_SCRIPT_ID = "indarth-json-ld";

function upsertMeta(attrName, attrValue, content) {
  if (typeof document === "undefined" || !content) return;
  const selector = `meta[${attrName}="${attrValue}"]`;
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", String(content));
}

function upsertCanonical(href) {
  if (typeof document === "undefined" || !href) return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export function resolveCanonicalUrl(relativePath = "") {
  if (typeof window === "undefined") return "";
  const origin = window.location.origin || "";
  const basePath = detectBasePath(window.location.pathname || "/");
  const cleanPath = String(relativePath || "").replace(/^\/+/, "");
  const pathname = cleanPath ? `${basePath}${cleanPath}` : window.location.pathname;
  return `${origin}${pathname}`;
}

export function setJsonLdSchemas(schemas = []) {
  if (typeof document === "undefined") return;
  const list = Array.isArray(schemas) ? schemas.filter((s) => s && typeof s === "object") : [];

  let script = document.getElementById(JSON_LD_SCRIPT_ID);
  if (!list.length) {
    if (script) script.remove();
    return;
  }

  if (!script) {
    script = document.createElement("script");
    script.id = JSON_LD_SCRIPT_ID;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }

  const payload = list.length === 1 ? list[0] : { "@context": "https://schema.org", "@graph": list };
  script.textContent = JSON.stringify(payload);
}

export function buildOrganizationJsonLd(siteUrl = "") {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: APP_CONFIG.appName,
    slogan: APP_CONFIG.tagline,
    description: APP_CONFIG.positioning
  };
  if (siteUrl && isSafeExternalUrl(siteUrl)) {
    schema.url = siteUrl;
  }
  return schema;
}

export function buildWebSiteJsonLd(siteUrl = "", searchUrlTemplate = "") {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: APP_CONFIG.appName,
    description: APP_CONFIG.positioning
  };
  if (siteUrl && isSafeExternalUrl(siteUrl)) {
    schema.url = siteUrl;
  }
  if (searchUrlTemplate && isSafeExternalUrl(searchUrlTemplate)) {
    schema.potentialAction = {
      "@type": "SearchAction",
      target: searchUrlTemplate,
      "query-input": "required name=q"
    };
  }
  return schema;
}

export function buildBreadcrumbJsonLd(items = []) {
  const elements = (Array.isArray(items) ? items : [])
    .filter((item) => item && typeof item.name === "string" && item.name.trim())
    .map((item, index) => {
      const entry = {
        "@type": "ListItem",
        position: index + 1,
        name: item.name.trim()
      };
      if (item.url && isSafeExternalUrl(item.url)) {
        entry.item = item.url;
      }
      return entry;
    });

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: elements
  };
}

export function buildProductJsonLd(product = {}, canonicalUrl = "") {
  if (!product || typeof product !== "object") return null;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: String(product.name || product.title || "Marketplace Listing").trim()
  };

  if (product.description || product.summary) {
    schema.description = String(product.description || product.summary).trim();
  }
  if (product.provider || product.providerName) {
    schema.brand = {
      "@type": "Brand",
      name: String(product.provider || product.providerName).trim()
    };
  }
  const sku = sanitizeSlug(String(product.slug || product.id || ""));
  if (sku) {
    schema.sku = sku;
  }
  if (canonicalUrl && isSafeExternalUrl(canonicalUrl)) {
    schema.url = canonicalUrl;
  }
  return schema;
}

export function buildFaqPageJsonLd(entries = []) {
  const mainEntity = (Array.isArray(entries) ? entries : [])
    .filter((item) => item && item.question && item.answer)
    .map((item) => ({
      "@type": "Question",
      name: String(item.question).trim(),
      acceptedAnswer: {
        "@type": "Answer",
        text: String(item.answer).trim()
      }
    }));

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity
  };
}

export function applySeoMetadata({
  title = "",
  description = "",
  canonicalPath = "",
  ogType = "website",
  ogImage = "",
  schemas = []
} = {}) {
  if (typeof document === "undefined") return;

  const cleanTitle = sanitizeQuery(title) || `${APP_CONFIG.appName} — ${APP_CONFIG.tagline}`;
  const cleanDescription = sanitizeQuery(description) || APP_CONFIG.positioning;
  const canonicalUrl = resolveCanonicalUrl(canonicalPath);

  document.title = cleanTitle;
  upsertMeta("name", "description", cleanDescription);
  upsertMeta("property", "og:title", cleanTitle);
  upsertMeta("property", "og:description", cleanDescription);
  upsertMeta("property", "og:type", ogType || "website");
  upsertMeta("property", "og:site_name", APP_CONFIG.appName);

  if (canonicalUrl) {
    upsertCanonical(canonicalUrl);
    upsertMeta("property", "og:url", canonicalUrl);
  }

  if (ogImage && isSafeExternalUrl(ogImage)) {
    upsertMeta("property", "og:image", ogImage);
  }

  setJsonLdSchemas(schemas);
}
