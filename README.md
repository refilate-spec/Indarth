# INDARTH — Digital & Financial Discovery Marketplace

**Official Tagline:** Discover More. Explore Better. Get More.

## Architecture
- **Single Application File:** `index.html` (HTML5, Custom CSS, Tailwind CSS CDN, Flowbite CDN, Vanilla ES Module JS).
- **Two External Data Files:**
  - `assets/data/products.json` — Categories, providers, collections, and product listings.
  - `assets/data/ads.json` — Banner, in-content, sticky bottom, and popup advertisement records.
- **No Backend / No Build Tools / No Admin Panel / No Auth.**

## Running Locally (HTTP/HTTPS Required)
Because ES Modules and `fetch()` do not work over `file://`, serve the folder over HTTP:
- **Python:** `python3 -m http.server 8000`
- **VS Code:** Use the **Live Server** extension.
- **Hosting:** Deploy directly to **Cloudflare Pages**, **GitHub Pages**, or **Netlify**.

## Notes
- The included datasets in `products.json` and `ads.json` are **demonstration records** and do not represent real-world endorsements or financial claims.
- Popup advertising follows the configured timing: **20 seconds** active browsing on first visit (paused when tab is hidden), and **30 minutes** after dismissal.
- For production optimization, consider compiling Tailwind CSS instead of using the Play CDN.
