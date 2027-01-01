<!-- File: docs/SEO.md -->
# INDARTH Technical SEO Guide

## 1. Metadata & Canonical Strategy
- Every page includes a unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, and Open Graph tags (`og:title`, `og:description`, `og:type`, `og:site_name`, `og:url`).
- `js/seo.js` dynamically resolves subdirectory-aware canonical URLs using `detectBasePath()` so root deployments and `/indarth/` subdirectory deployments generate accurate canonicals.

## 2. Structured Data (JSON-LD)
- `Organization` & `WebSite`: Site identity and `SearchAction` pointing to `pages/search.html?q={search_term_string}`.
- `BreadcrumbList`: Generated dynamically on catalog, discovery, personalized, and compliance pages.
- `Product`: Outputs factual listing name, description, brand/provider, SKU/slug, and URL without fabricating ratings, reviews, or live prices.
- `FAQPage`: Generated dynamically on `pages/faq.html` from verified FAQ items.

## 3. Crawler Directives
- `robots.txt` allows crawling of public pages and assets while referencing `sitemap.xml`.
- `sitemap.xml` lists `index.html` and all public `pages/*.html` routes using relative/deployment-consistent URLs.
