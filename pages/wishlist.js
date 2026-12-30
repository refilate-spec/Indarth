/**
 * INDARTH — Wishlist & Likes Manager
 */

import { STORAGE_KEYS } from './config.js';
import { getState, updateState } from './state.js';
import { storage } from './storage.js';
import { showToast } from './notifications.js';

export function getWishlistIds() {
  return storage.get(STORAGE_KEYS.wishlist, []);
}

export function getLikedIds() {
  return storage.get(STORAGE_KEYS.likes, []);
}

export function isWishlisted(productId) {
  return getWishlistIds().includes(productId);
}

export function isLiked(productId) {
  return getLikedIds().includes(productId);
}

export function toggleWishlist(productId, { silent = false } = {}) {
  const { active, items } = storage.toggleId(STORAGE_KEYS.wishlist, productId);
  updateState({ wishlist: items }, 'wishlist:updated');
  if (!silent) {
    showToast(active ? 'Saved to your wishlist.' : 'Removed from wishlist.', 'success');
  }
  return active;
}

export function toggleLike(productId, { silent = false } = {}) {
  const { active, items } = storage.toggleId(STORAGE_KEYS.likes, productId);
  updateState({ likes: items }, 'likes:updated');
  if (!silent) {
    showToast(active ? 'Product liked.' : 'Like removed.', 'info');
  }
  return active;
}

export function getWishlistProducts() {
  const ids = new Set(getWishlistIds());
  return (getState().products || []).filter((p) => ids.has(p.id));
}

export function getLikedProducts() {
  const ids = new Set(getLikedIds());
  return (getState().products || []).filter((p) => ids.has(p.id));
}

export function clearWishlist() {
  storage.set(STORAGE_KEYS.wishlist, []);
  updateState({ wishlist: [] }, 'wishlist:updated');
  showToast('Wishlist cleared.', 'info');
}
