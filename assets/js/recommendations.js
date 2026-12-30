/**
 * INDARTH — Transparent Local Recommendation Engine
 * Scores products using local activity signals (no external AI/ML).
 */

import { STORAGE_KEYS } from './config.js';
import { getState } from './state.js';
import { storage } from './storage.js';

export function getRecommendedProducts({ limit = 6, excludeIds = [] } = {}) {
  const { products = [] } = getState();
  const excluded = new Set(excludeIds);

  const wishlist = new Set(storage.get(STORAGE_KEYS.wishlist, []));
  const likes = new Set(storage.get(STORAGE_KEYS.likes, []));
  const recentViews = storage.get(STORAGE_KEYS.recentViews, []);
  const recentSearches = storage.get(STORAGE_KEYS.recentSearches, []).map((s) => s.toLowerCase());

  const preferredCategories = new Set();
  const preferredKeywords = new Set();

  products.forEach((p) => {
    if (wishlist.has(p.id) || likes.has(p.id) || recentViews.includes(p.id)) {
      preferredCategories.add(p.category);
      (p.keywords || []).forEach((k) => preferredKeywords.add(k.toLowerCase()));
    }
  });

  return products
    .filter((p) => !excluded.has(p.id))
    .map((product) => {
      let score = Number(product.popularity || 0) * 0.4;
      const reasons = [];

      if (preferredCategories.has(product.category)) {
        score += 30;
        reasons.push('Matches your viewed or saved categories');
      }

      const keywordHit = (product.keywords || []).some((k) => preferredKeywords.has(k.toLowerCase()));
      if (keywordHit) {
        score += 20;
        reasons.push('Similar features to items you liked');
      }

      const searchHit = recentSearches.some(
        (term) =>
          (product.title || '').toLowerCase().includes(term) ||
          (product.description || '').toLowerCase().includes(term) ||
          (product.keywords || []).some((k) => k.toLowerCase().includes(term))
      );
      if (searchHit) {
        score += 25;
        reasons.push('Matches your recent search');
      }

      if (product.featured) score += 12;
      if (product.trending) score += 10;

      if (!reasons.length) {
        reasons.push(product.featured ? 'Featured popular listing' : 'Popular on INDARTH');
      }

      return { product, score, reason: reasons[0] };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function getSimilarProducts(productId, limit = 4) {
  const { products = [] } = getState();
  const target = products.find((p) => p.id === productId);
  if (!target) return [];

  const targetKeywords = new Set((target.keywords || []).map((k) => k.toLowerCase()));

  return products
    .filter((p) => p.id !== productId)
    .map((p) => {
      let score = p.category === target.category ? 40 : 0;
      (p.keywords || []).forEach((k) => {
        if (targetKeywords.has(k.toLowerCase())) score += 8;
      });
      return { product: p, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.product);
}
