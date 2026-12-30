/**
 * INDARTH — Category Engine
 */

import { getState, updateState } from './state.js';
import { escapeHTML, resolvePath } from './utils.js';
import { storage } from './storage.js';
import { STORAGE_KEYS } from './config.js';

export function getCategoryCounts(products = []) {
  const counts = { all: products.length };
  products.forEach((p) => {
    counts[p.category] = (counts[p.category] || 0) + 1;
  });
  return counts;
}

export function getCategoryById(id) {
  return (getState().categories || []).find((c) => c.id === id || c.slug === id) || null;
}

export function getCategoryName(id) {
  const found = getCategoryById(id);
  return found ? found.name : id;
}

export function selectCategory(categoryId, { navigate = false } = {}) {
  const next = categoryId || 'all';
  updateState({ activeCategory: next }, 'category:changed');
  if (next !== 'all') {
    storage.pushUnique(STORAGE_KEYS.recentCategories, next, { maxItems: 10 });
  }
  if (navigate) {
    window.location.href = resolvePath(`pages/explore.html?category=${encodeURIComponent(next)}`);
  }
}

export function renderCategoryStrip(targetEl, { activeCategory = 'all', onSelect = null, showAll = true } = {}) {
  if (!targetEl) return;
  const { categories = [], products = [] } = getState();
  const counts = getCategoryCounts(products);

  const allChip = showAll
    ? `<button type="button" class="category-chip ${activeCategory === 'all' ? 'active' : ''}" data-category="all">
         <span>&#10024;</span>
         <span>All</span>
         <span class="chip-count">${counts.all || 0}</span>
       </button>`
    : '';

  const chipsHtml = categories
    .map((cat) => {
      const count = counts[cat.id] || 0;
      const isActive = activeCategory === cat.id;
      return `
        <button type="button" class="category-chip ${isActive ? 'active' : ''}" data-category="${escapeHTML(cat.id)}">
          <span>${cat.icon || '&#128230;'}</span>
          <span>${escapeHTML(cat.name)}</span>
          <span class="chip-count">${count}</span>
        </button>
      `;
    })
    .join('');

  targetEl.innerHTML = `<div class="category-strip" role="tablist" aria-label="Product Categories">${allChip}${chipsHtml}</div>`;

  targetEl.querySelectorAll('.category-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const catId = btn.dataset.category;
      targetEl.querySelectorAll('.category-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (typeof onSelect === 'function') {
        onSelect(catId);
      } else {
        selectCategory(catId, { navigate: false });
      }
    });
  });
}
