/**
 * INDARTH — Sorting & Layout Switcher Engine
 */

import { STORAGE_KEYS } from './config.js';
import { storage } from './storage.js';
import { getState, updateState } from './state.js';

export const SORT_OPTIONS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'commission_desc', label: 'Highest Commission' },
  { value: 'price_asc', label: 'Lowest Price' },
  { value: 'price_desc', label: 'Highest Price' },
  { value: 'rating_desc', label: 'Highest Rating' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'az', label: 'A–Z' },
  { value: 'za', label: 'Z–A' },
];

export function sortProducts(products = [], sortBy = 'recommended') {
  const list = [...products];
  switch (sortBy) {
    case 'newest':
      return list.sort((a, b) => new Date(b.createdDate || 0) - new Date(a.createdDate || 0));
    case 'oldest':
      return list.sort((a, b) => new Date(a.createdDate || 0) - new Date(b.createdDate || 0));
    case 'commission_desc':
      return list.sort((a, b) => Number(b.commission || 0) - Number(a.commission || 0));
    case 'price_asc':
      return list.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    case 'price_desc':
      return list.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    case 'rating_desc':
      return list.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    case 'popular':
      return list.sort((a, b) => Number(b.popularity || 0) - Number(a.popularity || 0));
    case 'az':
      return list.sort((a, b) => String(a.title).localeCompare(String(b.title)));
    case 'za':
      return list.sort((a, b) => String(b.title).localeCompare(String(a.title)));
    case 'recommended':
    default:
      return list.sort(
        (a, b) =>
          (b.featured ? 20 : 0) +
          (b.trending ? 15 : 0) +
          Number(b.popularity || 0) -
          ((a.featured ? 20 : 0) + (a.trending ? 15 : 0) + Number(a.popularity || 0))
      );
  }
}

export function setLayout(layout) {
  const valid = layout === 'list' ? 'list' : 'grid';
  storage.set(STORAGE_KEYS.layout, valid);
  updateState({ layout: valid }, 'layout:changed');
  return valid;
}

export function getLayout() {
  return getState().layout || storage.get(STORAGE_KEYS.layout, 'grid');
}
