<!-- File: docs/SETUP.md -->
# INDARTH Setup & Local Execution Guide

## 1. Prerequisites
INDARTH is a zero-build static web application built exclusively with HTML5, CSS3, Vanilla JavaScript ES2022 modules, static JSON, and browser LocalStorage.

- Any modern browser supporting ES Modules (`<script type="module">`)
- Any static HTTP server (never open `index.html` over `file://`, as browsers block `fetch()` and ES Module imports on `file://` origins)

## 2. Running Locally
From the repository root, start any static HTTP server:

```bash
# Python 3
python3 -m http.server 8080

# Node http-server (optional static server only, no build step)
npx http-server -p 8080 -c-1

# PHP built-in static server (optional)
php -S localhost:8080
