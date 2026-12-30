/**
 * INDARTH — User Activity & History Engine
 */

import { APP_CONFIG, STORAGE_KEYS } from './config.js';
import { getState, updateState } from './state.js';
import { storage } from './storage.js';

export function logActivity(type, label, refId = null) {
  const entry = {
    id: `act_${Date.now().toString(36)}`,
    type,
    label,
    refId,
    timestamp: new Date().toISOString(),
  };

  const list = storage.get(STORAGE_KEYS.userActivity, []);
  const arr = Array.isArray(list) ? list : [];

  // Prevent immediate duplicate consecutive entries
  const filtered = arr.filter(
    (item, index) => !(index === 0 && item.type === type && item.refId === refId && item.label === label)
  );

  filtered.unshift(entry);
  const trimmed = filtered.slice(0, APP_CONFIG.maxActivityLog);
  storage.set(STORAGE_KEYS.userActivity, trimmed);
  updateState({ activity: trimmed }, 'activity:updated');
  return trimmed;
}

export function getActivityLog() {
  return storage.get(STORAGE_KEYS.userActivity, []);
}

export function getRecentViewsProducts() {
  const viewIds = storage.get(STORAGE_KEYS.recentViews, []);
  const products = getState().products || [];
  const map = new Map(products.map((p) => [p.id, p]));
  return viewIds.map((id) => map.get(id)).filter(Boolean);
}

export function getRecentCategories() {
  return storage.get(STORAGE_KEYS.recentCategories, []);
}

export function clearRecentViews() {
  storage.set(STORAGE_KEYS.recentViews, []);
  updateState({ recentViews: [] }, 'recentViews:updated');
}

export function clearActivityLog() {
  storage.set(STORAGE_KEYS.userActivity, []);
  updateState({ activity: [] }, 'activity:updated');
}
