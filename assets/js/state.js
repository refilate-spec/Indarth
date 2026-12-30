/**
 * INDARTH — Centralized State Manager
 * Pub/Sub store for cross-module synchronization.
 */

import { APP_CONFIG, STORAGE_KEYS } from './config.js';
import { storage } from './storage.js';

const listeners = new Map();

const state = {
  initialized: false,
  theme: storage.get(STORAGE_KEYS.theme, APP_CONFIG.defaultTheme),
  layout: storage.get(STORAGE_KEYS.layout, APP_CONFIG.defaultLayout),
  products: [],
  categories: [],
  offers: [],
  announcements: [],
  banners: [],
  faq: [],
  settings: {},
  wishlist: storage.get(STORAGE_KEYS.wishlist, []),
  likes: storage.get(STORAGE_KEYS.likes, []),
  recentViews: storage.get(STORAGE_KEYS.recentViews, []),
  recentSearches: storage.get(STORAGE_KEYS.recentSearches, []),
  recentCategories: storage.get(STORAGE_KEYS.recentCategories, []),
  priceWatch: storage.get(STORAGE_KEYS.priceWatch, []),
  activity: storage.get(STORAGE_KEYS.userActivity, []),
  activeCategory: 'all',
  searchQuery: '',
  filters: {
    type: 'all', // 'all' | 'free' | 'paid'
    badge: 'all',
    provider: 'all',
    availability: 'all',
    minPrice: null,
    maxPrice: null,
    minCommission: null,
    minRating: 0,
    featuredOnly: false,
    newOnly: false,
  },
  sortBy: 'recommended',
};

export function getState() {
  return state;
}

export function subscribe(event, callback) {
  if (!listeners.has(event)) listeners.set(event, new Set());
  listeners.get(event).add(callback);
  return () => listeners.get(event)?.delete(callback);
}

export function emit(event, payload) {
  listeners.get(event)?.forEach((cb) => {
    try {
      cb(payload, state);
    } catch (err) {
      console.error(`[State] Listener error for "${event}":`, err);
    }
  });
  listeners.get('*')?.forEach((cb) => {
    try {
      cb({ event, payload }, state);
    } catch (err) {
      console.error('[State] Wildcard listener error:', err);
    }
  });
}

export function updateState(partial, eventName = 'state:updated') {
  Object.assign(state, partial);
  emit(eventName, partial);
}
