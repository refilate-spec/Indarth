/**
 * INDARTH — Storage Layer
 * Safe JSON parsing, versioning, duplicate prevention, and in-memory fallback.
 */

import { APP_CONFIG, STORAGE_KEYS } from './config.js';

const memoryStore = new Map();

function isStorageAvailable(type = 'localStorage') {
  try {
    const store = window[type];
    const probe = '__indarth_probe__';
    store.setItem(probe, '1');
    store.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

const hasLocal = isStorageAvailable('localStorage');
const hasSession = isStorageAvailable('sessionStorage');

export const storage = {
  get(key, fallback = null, useSession = false) {
    try {
      const raw = useSession
        ? hasSession ? sessionStorage.getItem(key) : memoryStore.get(`s:${key}`)
        : hasLocal ? localStorage.getItem(key) : memoryStore.get(`l:${key}`);

      if (raw === null || raw === undefined) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      console.warn(`[Storage] Failed to parse key "${key}":`, err);
      return fallback;
    }
  },

  set(key, value, useSession = false) {
    try {
      const serialized = JSON.stringify(value);
      if (useSession) {
        if (hasSession) sessionStorage.setItem(key, serialized);
        else memoryStore.set(`s:${key}`, serialized);
      } else {
        if (hasLocal) localStorage.setItem(key, serialized);
        else memoryStore.set(`l:${key}`, serialized);
      }
      return true;
    } catch (err) {
      console.warn(`[Storage] Failed to save key "${key}":`, err);
      return false;
    }
  },

  remove(key, useSession = false) {
    try {
      if (useSession) {
        if (hasSession) sessionStorage.removeItem(key);
        else memoryStore.delete(`s:${key}`);
      } else {
        if (hasLocal) localStorage.removeItem(key);
        else memoryStore.delete(`l:${key}`);
      }
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Prepends an item to a list in storage, preventing duplicates and capping length.
   */
  pushUnique(key, item, { maxItems = 50, idField = null } = {}) {
    const list = this.get(key, []);
    const arr = Array.isArray(list) ? list : [];

    const filtered = arr.filter((entry) => {
      if (idField && typeof entry === 'object' && typeof item === 'object') {
        return entry[idField] !== item[idField];
      }
      return entry !== item;
    });

    filtered.unshift(item);
    const trimmed = filtered.slice(0, maxItems);
    this.set(key, trimmed);
    return trimmed;
  },

  /**
   * Toggles a string/number ID in a stored array.
   */
  toggleId(key, id) {
    const list = this.get(key, []);
    const arr = Array.isArray(list) ? list : [];
    const exists = arr.includes(id);
    const next = exists ? arr.filter((item) => item !== id) : [id, ...arr];
    this.set(key, next);
    return { active: !exists, items: next };
  },

  /**
   * Initializes storage metadata and handles version migrations cleanly.
   */
  init() {
    const meta = this.get(STORAGE_KEYS.meta, null);
    if (!meta || meta.storageVersion !== APP_CONFIG.storageVersion) {
      this.set(STORAGE_KEYS.meta, {
        storageVersion: APP_CONFIG.storageVersion,
        initializedAt: meta?.initializedAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  },

  /**
   * Exports all indarth_* keys as a structured backup object.
   */
  exportAll() {
    const snapshot = {
      app: APP_CONFIG.name,
      version: APP_CONFIG.version,
      storageVersion: APP_CONFIG.storageVersion,
      exportedAt: new Date().toISOString(),
      data: {},
    };

    Object.entries(STORAGE_KEYS).forEach(([alias, key]) => {
      const value = this.get(key, null);
      if (value !== null) snapshot.data[alias] = value;
    });

    return snapshot;
  },

  /**
   * Clears all INDARTH keys without touching unrelated origin data.
   */
  clearAll() {
    Object.values(STORAGE_KEYS).forEach((key) => this.remove(key));
    this.init();
  },
};
