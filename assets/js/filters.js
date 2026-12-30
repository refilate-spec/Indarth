/**
 * INDARTH — Advanced Filter Engine
 */

import { getState, updateState } from './state.js';

export const DEFAULT_FILTERS = {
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
};

export function applyFilters(products = [], { category = 'all', filters = DEFAULT_FILTERS } = {}) {
  return products.filter((p) => {
    if (category && category !== 'all' && p.category !== category) return false;

    if (filters.type === 'free' && Number(p.price) !== 0) return false;
    if (filters.type === 'paid' && Number(p.price) <= 0) return false;

    if (filters.badge && filters.badge !== 'all') {
      const hasBadge = (p.badges || []).some((b) => b.toUpperCase() === filters.badge.toUpperCase());
      if (!hasBadge) return false;
    }

    if (filters.provider && filters.provider !== 'all' && p.provider !== filters.provider) return false;
    if (filters.availability && filters.availability !== 'all' && p.availability !== filters.availability) return false;

    if (filters.minPrice !== null && filters.minPrice !== '' && Number(p.price) < Number(filters.minPrice)) return false;
    if (filters.maxPrice !== null && filters.maxPrice !== '' && Number(p.price) > Number(filters.maxPrice)) return false;

    if (filters.minCommission !== null && filters.minCommission !== '' && Number(p.commission || 0) < Number(filters.minCommission)) {
      return false;
    }

    if (filters.minRating > 0 && Number(p.rating || 0) < Number(filters.minRating)) return false;
    if (filters.featuredOnly && !p.featured) return false;
    if (filters.newOnly && !p.isNew) return false;

    return true;
  });
}

export function getUniqueProviders(products = []) {
  return Array.from(new Set(products.map((p) => p.provider).filter(Boolean))).sort();
}

export function countActiveFilters(filters = DEFAULT_FILTERS) {
  let count = 0;
  if (filters.type !== 'all') count++;
  if (filters.badge !== 'all') count++;
  if (filters.provider !== 'all') count++;
  if (filters.availability !== 'all') count++;
  if (filters.minPrice !== null && filters.minPrice !== '') count++;
  if (filters.maxPrice !== null && filters.maxPrice !== '') count++;
  if (filters.minCommission !== null && filters.minCommission !== '') count++;
  if (Number(filters.minRating) > 0) count++;
  if (filters.featuredOnly) count++;
  if (filters.newOnly) count++;
  return count;
}

export function resetAllFilters() {
  updateState({ activeCategory: 'all', filters: { ...DEFAULT_FILTERS } }, 'filters:changed');
}
