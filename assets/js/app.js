/**
 * INDARTH — Application Bootstrapper
 * Loads default JSON data, applies LocalStorage overrides, and initializes core systems.
 */

import { DATA_FILES, STORAGE_KEYS } from './config.js';
import { storage } from './storage.js';
import { fetchJSON } from './utils.js';
import { getState, updateState, emit } from './state.js';

function applyInitialTheme() {
  const saved = storage.get(STORAGE_KEYS.theme, 'dark');
  const resolved =
    saved === 'system'
      ? window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark'
      : saved;

  document.documentElement.setAttribute('data-theme', resolved);
  document.documentElement.setAttribute('data-theme-mode', saved);
}

async function loadDataset(key, filePath, overrideStorageKey = null) {
  if (overrideStorageKey) {
    const localOverride = storage.get(overrideStorageKey, null);
    if (localOverride && (Array.isArray(localOverride) ? localOverride.length > 0 : Object.keys(localOverride).length > 0)) {
      return localOverride;
    }
  }
  try {
    return await fetchJSON(filePath);
  } catch (err) {
    console.warn(`[App] Could not load "${key}" from ${filePath}:`, err.message);
    return Array.isArray(getState()[key]) ? [] : {};
  }
}

export async function bootstrapApp() {
  storage.init();
  applyInitialTheme();

  const [products, categories, offers, announcements, banners, faq, settings] =
    await Promise.all([
      loadDataset('products', DATA_FILES.products, STORAGE_KEYS.products),
      loadDataset('categories', DATA_FILES.categories, STORAGE_KEYS.categories),
      loadDataset('offers', DATA_FILES.offers, STORAGE_KEYS.offers),
      loadDataset('announcements', DATA_FILES.announcements),
      loadDataset('banners', DATA_FILES.banners),
      loadDataset('faq', DATA_FILES.faq),
      loadDataset('settings', DATA_FILES.settings, STORAGE_KEYS.settings),
    ]);

  updateState(
    {
      initialized: true,
      products: Array.isArray(products) ? products : [],
      categories: Array.isArray(categories) ? categories : [],
      offers: Array.isArray(offers) ? offers : [],
      announcements: Array.isArray(announcements) ? announcements : [],
      banners: Array.isArray(banners) ? banners : [],
      faq: Array.isArray(faq) ? faq : [],
      settings: settings && typeof settings === 'object' ? settings : {},
    },
    'app:ready'
  );

  emit('theme:changed', storage.get(STORAGE_KEYS.theme, 'dark'));
  return getState();
}

// Auto-initialize when loaded as a module on standard pages
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => bootstrapApp());
} else {
  bootstrapApp();
}
