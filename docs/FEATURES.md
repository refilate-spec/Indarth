<!-- File: docs/FEATURES.md -->
# INDARTH Marketplace Features

## 1. Financial & Digital Discovery Catalogs
- **Financial Marketplace (`pages/financial.html`)**: Credit cards, secured credit cards, savings accounts, loans, demat accounts, investment products, cryptocurrency platforms, and insurance listings.
- **Digital Marketplace (`pages/digital.html`)**: SaaS tools, software suites, online services, affiliate offers, and digital store products.
- **Categories & Subcategories (`pages/categories.html`, `pages/category.html`)**: Domain filtering (`financial` / `digital`), subcategory chips, and query-parameter navigation.
- **Providers Directory (`pages/providers.html`, `pages/provider.html`)**: Provider profiles with category tags, external official links, and transparency disclosures.
- **Curated Collections (`pages/collections.html`)**: Featured and themed product groupings backed by `data/collections.json`.
- **Active Offers (`pages/offers.html`)**: Filters out expired or inactive offers using `startDate`, `endDate`, and `status` validation.

## 2. Browser-Local Personalization & Tools
- **Wishlist (`pages/wishlist.html`)**: Stores saved product slugs in browser LocalStorage with item removal and clear-all controls.
- **Recently Viewed (`pages/recently-viewed.html`)**: Tracks viewed listings locally in the browser with one-click history clearing.
- **Target Price Watch**: *Target Price Watch — Browser-local tracking, not real-time price monitoring.* Records user-defined target prices locally without external price APIs or live alerts.
- **Rule-Based Discovery Assistant**: *Rule-based Discovery Assistant — Not an LLM or live AI service.* Matches keywords, categories, and attributes against static JSON datasets.
- **Local Analytics (`js/analytics.js`)**: *Local Analytics — Stored only in this browser.* Bounded LocalStorage ring buffer with JSON export and clear controls.

## 3. Integrated Advertisement System
- Preserves `js/ads-engine.js`, `js/ads-renderer.js`, `js/ads-analytics.js`, `css/ads.css`, `data/ads.json`, and `data/ad-settings.json`.
- Maximum 2 in-content ad slots per page; empty slots are hidden automatically.
- Single global popup controller: first eligible popup after 20 seconds, minimum 30-minute repeat interval, pauses countdown when tab is hidden, supports `Escape`, traps focus, and restores focus on close.
