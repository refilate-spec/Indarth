/**
 * INDARTH — Admin Category Manager
 */

import { STORAGE_KEYS } from '../config.js';
import { getState } from '../state.js';
import { slugify } from '../utils.js';
import { saveOverride } from './admin.js';
import { showToast } from '../notifications.js';

export function getAdminCategories() {
  return [...(getState().categories || [])];
}

export function addCategory({ name, group = 'additional', icon = '&#128230;', description = '' }) {
  const cleanName = String(name || '').trim();
  if (!cleanName) return null;
  const id = slugify(cleanName);
  const current = getAdminCategories();
  if (current.some((c) => c.id === id)) {
    showToast('Category already exists.', 'warning');
    return null;
  }

  const next = [...current, { id, slug: id, name: cleanName, group, icon, description }];
  saveOverride(STORAGE_KEYS.categories, 'categories', next, 'categories:updated');
  showToast(`Category "${cleanName}" added.`, 'success');
  return next;
}

export function removeCategory(categoryId) {
  const next = getAdminCategories().filter((c) => c.id !== categoryId);
  saveOverride(STORAGE_KEYS.categories, 'categories', next, 'categories:updated');
  showToast('Category removed.', 'info');
  return next;
}
