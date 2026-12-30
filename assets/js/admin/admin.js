/**
 * INDARTH — Admin Shared Shell & Helpers
 */

import { bootstrapApp } from '../app.js';
import { initThemeListener } from '../theme.js';
import { getState, updateState } from '../state.js';
import { storage } from '../storage.js';
import { DATA_FILES, STORAGE_KEYS, resolvePath } from '../config.js';
import { escapeHTML, fetchJSON } from '../utils.js';

export function renderAdminShell(activeKey = 'dashboard', title = 'Admin Dashboard', subtitle = '') {
  const host = document.getElementById('admin-app-root');
  if (!host) return;

  const navItems = [
    { key: 'dashboard', label: 'Dashboard', href: 'admin/index.html' },
    { key: 'products', label: 'Products', href: 'admin/products.html' },
    { key: 'categories', label: 'Categories', href: 'admin/categories.html' },
    { key: 'offers', label: 'Offers', href: 'admin/offers.html' },
    { key: 'settings', label: 'Settings', href: 'admin/settings.html' },
    { key: 'data', label: 'Data Manager', href: 'admin/data-manager.html' },
  ];

  host.innerHTML = `
    <div class="admin-shell">
      <aside class="admin-sidebar" aria-label="Admin Navigation">
        <div>
          <a href="${resolvePath('index.html')}" class="brand-logo">
            <span class="brand-mark">IN</span>
            <span>INDARTH CMS</span>
          </a>
          <p style="font-size:0.75rem;color:var(--text-muted);margin-top:0.35rem;">
            LocalStorage override layer over static JSON.
          </p>
        </div>

        <nav class="admin-nav">
          ${navItems
            .map(
              (item) => `
            <a href="${resolvePath(item.href)}" class="nav-link ${activeKey === item.key ? 'active' : ''}">
              ${escapeHTML(item.label)}
            </a>
          `
            )
            .join('')}
        </nav>

        <div style="margin-top:auto;display:flex;flex-direction:column;gap:0.4rem;">
          <a href="${resolvePath('index.html')}" class="btn btn-secondary btn-sm">View Storefront &rarr;</a>
        </div>
      </aside>

      <main class="admin-main">
        <div class="section-header">
          <div>
            <h1 class="section-title">${escapeHTML(title)}</h1>
            ${subtitle ? `<p class="section-subtitle">${escapeHTML(subtitle)}</p>` : ''}
          </div>
        </div>
        <div id="admin-page-content"></div>
      </main>
    </div>
  `;
}

export async function initAdminPage(activeKey, title, subtitle, onReady) {
  initThemeListener();
  await bootstrapApp();
  renderAdminShell(activeKey, title, subtitle);
  if (typeof onReady === 'function') {
    await onReady(getState());
  }
}

export function saveOverride(storageKey, stateKey, value, eventName) {
  storage.set(storageKey, value);
  updateState({ [stateKey]: value }, eventName);
}

export async function resetDatasetFromJson(datasetName) {
  const fileMap = {
    products: [DATA_FILES.products, STORAGE_KEYS.products, 'products'],
    categories: [DATA_FILES.categories, STORAGE_KEYS.categories, 'categories'],
    offers: [DATA_FILES.offers, STORAGE_KEYS.offers, 'offers'],
    settings: [DATA_FILES.settings, STORAGE_KEYS.settings, 'settings'],
  };
  const entry = fileMap[datasetName];
  if (!entry) return null;
  const [filePath, storageKey, stateKey] = entry;
  const fresh = await fetchJSON(filePath);
  storage.remove(storageKey);
  updateState({ [stateKey]: fresh }, `${stateKey}:reset`);
  return fresh;
}
