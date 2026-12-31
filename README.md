# INDARTH

**Discover More. Explore Better. Get More.**

INDARTH is a modular, static multi-file digital products, financial services, affiliate offers, and online store discovery marketplace built with HTML5, CSS3, Vanilla JavaScript (ES Modules), JSON, and LocalStorage.

## Tech Stack
- HTML5, CSS3 (Custom Properties, Glassmorphism, Dark/Light/System themes)
- Vanilla JavaScript ES6+ with native ES Modules
- JSON structured data files (`data/*.json`)
- `localStorage` / `sessionStorage` client-side persistence & override layer
- Zero build tools, zero backend, zero frontend frameworks

## Local Development
Because the project uses native ES Modules (`<script type="module">`) and `fetch()` for JSON files, serve the directory over HTTP rather than opening `index.html` via `file://`.

```bash
# Python 3
python -m http.server 8080

# Or VS Code Live Server extension
INDARTH/
├── index.html                          # 19-section integrated storefront homepage
├── README.md                           # Project overview, architecture & deployment notes
│
├── pages/
│   ├── explore.html                    # Search, category strip, filter drawer, sorting & grid/list view
│   ├── categories.html                 # 15-category directory with live counts
│   ├── trending.html                   # Popularity-ranked trending listings
│   ├── wishlist.html                   # Saved wishlist items with live sync
│   ├── recent.html                     # Recently viewed product history
│   ├── activity.html                   # Activity summary, recent searches & recommendations
│   ├── product.html                    # Deep-linked product detail page + related items
│   ├── offers.html                     # Featured/exclusive offers, expiry badges & watched items
│   ├── about.html                      # About & affiliate/financial disclosures
│   ├── contact.html                    # Client-validated contact form
│   ├── privacy.html                    # LocalStorage & third-party link privacy policy
│   └── terms.html                      # Terms, disclaimers & local CMS notes
│
├── admin/
│   ├── index.html                      # CMS dashboard & overview metrics
│   ├── products.html                   # Add, duplicate, toggle featured/trending & delete products
│   ├── categories.html                 # Add & remove categories in local override layer
│   ├── offers.html                     # Create & delete promotional/affiliate offers
│   ├── settings.html                   # Marketplace display settings
│   └── data-manager.html               # JSON import, validation, export, full backup & reset
│
├── assets/
│   ├── css/
│   │   ├── main.css                    # Master stylesheet & accessibility/reduced-motion rules
│   │   ├── variables.css               # Design tokens (typography, spacing, radii, z-index)
│   │   ├── themes.css                  # Dark (#0a0a0c / #121212) & Light themes
│   │   ├── layout.css                  # Containers, grids, hero & footer layout
│   │   ├── navigation.css              # Announcement bar, sticky header, category strip & mobile nav
│   │   ├── components.css              # Buttons, badges, FAQ accordion & toasts
│   │   ├── cards.css                   # Grid & list product cards, offer & banner cards
│   │   ├── forms.css                   # Search box, dropdowns, inputs & toolbars
│   │   ├── modals.css                  # Quick View / Share modals & filter drawer
│   │   ├── responsive.css              # Breakpoints & mobile layout adjustments
│   │   └── admin.css                   # Admin sidebar, stat cards & data tables
│   │
│   └── js/
│       ├── app.js                      # JSON loader + LocalStorage override bootstrapper
│       ├── config.js                   # Global config, storage keys, intent map & path resolver
│       ├── state.js                    # Pub/Sub centralized state store
│       ├── storage.js                  # Versioned LocalStorage/SessionStorage + memory fallback
│       ├── utils.js                    # HTML escaping, currency/date formatters, debounce, copy
│       ├── theme.js                    # Dark / Light / System theme manager
│       ├── components.js               # Header, announcement bar, mobile nav, footer & FAQ
│       ├── notifications.js            # Centralized toast notifications
│       ├── categories.js               # Category counts, selection & horizontal strip
│       ├── products.js                 # Badge rendering, grid/list cards & delegated actions
│       ├── search.js                   # Instant search, autocomplete, highlighting & intent assistant
│       ├── filters.js                  # Multi-criteria filtering & active filter counts
│       ├── sorting.js                  # 10 sort modes & persisted Grid/List switcher
│       ├── modal.js                    # Quick View & generic modal dialog engine
│       ├── wishlist.js                 # Wishlist & likes helpers
│       ├── activity.js                 # Chronological activity & recent views tracker
│       ├── recommendations.js          # Transparent local recommendation & similarity engine
│       ├── sharing.js                  # Native Web Share, WhatsApp, Telegram, X & Copy Link
│       ├── price-watch.js              # LocalStorage Price Watch & baseline comparison
│       ├── offers.js                   # Offer status & expiry evaluator
│       ├── validation.js               # Email, HTTP URL & contact form validation
│       └── admin/
│           ├── admin.js                # Admin shell renderer & dataset reset helpers
│           ├── product-manager.js      # Product CRUD & duplication
│           ├── category-manager.js     # Category CRUD
│           ├── offer-manager.js        # Offer CRUD
│           ├── settings-manager.js     # Settings persistence
│           └── data-manager.js         # JSON import, validation, export & backup
│
└── data/
    ├── products.json                   # Demonstration product catalog across categories
    ├── categories.json                 # 15 categories (8 primary + 7 additional)
    ├── offers.json                     # Partner & promotional offers
    ├── announcements.json              # Top announcement ticker items
    ├── banners.json                    # Promotional spotlight banners
    ├── faq.json                        # Frequently asked questions
    └── settings.json                   # Default marketplace settings
