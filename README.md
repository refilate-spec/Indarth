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
