/**
 * INDARTH — Price Watch Engine
 * Tracks watched products and recorded price points in LocalStorage.
 */

import { STORAGE_KEYS } from './config.js';
import { storage } from './storage.js';
import { getState, updateState } from './state.js';
import { showToast } from './notifications.js';

export function getPriceWatchList() {
  const list = storage.get(STORAGE_KEYS.priceWatch, []);
  return Array.isArray(list) ? list : [];
}

export function isWatchingPrice(productId) {
  return getPriceWatchList().some((entry) => entry.productId === productId);
}

export function togglePriceWatch(productId) {
  const product = (getState().products || []).find((p) => p.id === productId);
  if (!product) return false;

  const currentList = getPriceWatchList();
  const existsIndex = currentList.findIndex((item) => item.productId === productId);

  let nextList;
  let watching;

  if (existsIndex >= 0) {
    nextList = currentList.filter((item) => item.productId !== productId);
    watching = false;
    showToast('Removed from Price Watch.', 'info');
  } else {
    const newEntry = {
      productId: product.id,
      watchedPrice: Number(product.price || 0),
      currency: product.currency || 'INR',
      addedAt: new Date().toISOString(),
    };
    nextList = [newEntry, ...currentList];
    watching = true;
    showToast('Added to Price Watch.', 'success');
  }

  storage.set(STORAGE_KEYS.priceWatch, nextList);
  updateState({ priceWatch: nextList }, 'priceWatch:updated');
  return watching;
}

export function getPriceStatus(product, watchEntry = null) {
  const currentPrice = Number(product?.price || 0);
  if (!watchEntry) {
    return {
      status: 'tracked',
      label: currentPrice === 0 ? 'Free' : `₹${currentPrice}`,
      diff: 0,
    };
  }

  const baseline = Number(watchEntry.watchedPrice ?? currentPrice);
  const diff = currentPrice - baseline;

  if (diff < 0) {
    return { status: 'dropped', label: `Price Drop (₹${Math.abs(diff)})`, diff };
  }
  if (diff > 0) {
    return { status: 'increased', label: `Price Up (+₹${diff})`, diff };
  }
  return { status: 'unchanged', label: 'Unchanged', diff: 0 };
}
