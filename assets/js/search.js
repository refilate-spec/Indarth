/**
 * INDARTH — Advanced Client-Side Search & Intent Discovery Engine
 * Uses local keyword and intent matching (no external AI or ML services).
 */

import { APP_CONFIG, INTENT_MAP, STORAGE_KEYS } from './config.js';
import { getState, updateState } from './state.js';
import { storage } from './storage.js';
import { debounce, escapeHTML, highlightMatches, resolvePath } from './utils.js';
import { getCategoryName } from './categories.js';

export const POPULAR_SEARCHES = [
  'Zero Balance',
  'Lifetime Free',
  'Demat',
  'Credit Cards',
  'Free Tools',
  'High Commission',
  'Web Hosting',
  'Insurance',
];

function buildSearchableText(product) {
  return [
    product.title,
    product.category,
    getCategoryName(product.category),
    product.provider,
    product.description,
    product.shortDescription,
    product.commissionType,
    product.price === 0 ? 'free zero cost' : `${product.price}`,
    product.commission ? `commission ${product.commission}` : '',
    ...(product.keywords || []),
    ...(product.badges || []),
    ...(product.features || []),
    ...(product.benefits || []),
  ]
    .join(' ')
    .toLowerCase();
}

export function resolveIntentKeywords(query = '') {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const matchedTerms = new Set([q]);

  Object.entries(INTENT_MAP).forEach(([intent, terms]) => {
    if (q.includes(intent) || intent.includes(q)) {
      terms.forEach((t) => matchedTerms.add(t.toLowerCase()));
    }
  });

  return Array.from(matchedTerms);
}

export function searchProducts(products = [], query = '') {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return products;

  const terms = resolveIntentKeywords(trimmed);

  return products
    .map((product) => {
      const haystack = buildSearchableText(product);
      const titleLower = (product.title || '').toLowerCase();
      let score = 0;

      if (titleLower.includes(trimmed)) score += 10;
      if ((product.provider || '').toLowerCase().includes(trimmed)) score += 6;
      if ((product.category || '').toLowerCase().includes(trimmed)) score += 5;

      terms.forEach((term) => {
        if (haystack.includes(term)) score += 3;
      });

      return { product, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || (b.product.popularity || 0) - (a.product.popularity || 0))
    .map((entry) => entry.product);
}

export function saveRecentSearch(query) {
  const clean = query.trim();
  if (clean.length < 2) return;
  const updated = storage.pushUnique(STORAGE_KEYS.recentSearches, clean, {
    maxItems: APP_CONFIG.maxRecentSearches,
  });
  updateState({ recentSearches: updated }, 'search:history');
}

export function getRecentSearches() {
  return storage.get(STORAGE_KEYS.recentSearches, []);
}

export function clearSearchHistory() {
  storage.set(STORAGE_KEYS.recentSearches, []);
  updateState({ recentSearches: [] }, 'search:history');
}

export function initSearchWidget({ inputEl, dropdownEl, clearBtn = null, onSearch = null } = {}) {
  if (!inputEl || !dropdownEl) return;

  const renderDropdown = (query = '') => {
    const trimmed = query.trim();
    const { products = [] } = getState();

    if (!trimmed) {
      const recent = getRecentSearches();
      dropdownEl.innerHTML = `
        ${
          recent.length
            ? `<div style="padding:0.5rem 1rem;font-size:0.75rem;color:var(--text-muted);display:flex;justify-content:space-between;">
                 <span>Recent Searches</span>
                 <button type="button" data-clear-history="true" style="color:var(--accent-emerald);font-size:0.75rem;">Clear</button>
               </div>
               ${recent
                 .slice(0, 5)
                 .map(
                   (term) => `
                 <div class="search-suggestion-item" data-suggest="${escapeHTML(term)}">
                   <span>&#9201; ${escapeHTML(term)}</span>
                   <span style="font-size:0.75rem;color:var(--text-muted);">Recent</span>
                 </div>`
                 )
                 .join('')}`
            : ''
        }
        <div style="padding:0.5rem 1rem;font-size:0.75rem;color:var(--text-muted);">Popular Searches</div>
        ${POPULAR_SEARCHES.slice(0, 6)
          .map(
            (term) => `
          <div class="search-suggestion-item" data-suggest="${escapeHTML(term)}">
            <span>&#128293; ${escapeHTML(term)}</span>
            <span style="font-size:0.75rem;color:var(--text-muted);">Popular</span>
          </div>`
          )
          .join('')}
      `;
      dropdownEl.classList.add('open');
      return;
    }

    const matches = searchProducts(products, trimmed).slice(0, 7);
    if (!matches.length) {
      dropdownEl.innerHTML = `
        <div style="padding:1rem;font-size:0.875rem;color:var(--text-secondary);">
          No direct matches for "<strong>${escapeHTML(trimmed)}</strong>". Try:
          <div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-top:0.5rem;">
            ${POPULAR_SEARCHES.slice(0, 4)
              .map(
                (t) => `<button type="button" class="btn btn-secondary btn-sm" data-suggest="${escapeHTML(t)}">${escapeHTML(t)}</button>`
              )
              .join('')}
          </div>
        </div>
      `;
      dropdownEl.classList.add('open');
      return;
    }

    dropdownEl.innerHTML = matches
      .map(
        (p) => `
      <a href="${resolvePath(`pages/product.html?id=${encodeURIComponent(p.id)}`)}" class="search-suggestion-item">
        <div>
          <div style="font-weight:600;">${highlightMatches(p.title, trimmed)}</div>
          <div style="font-size:0.75rem;color:var(--text-muted);">${escapeHTML(getCategoryName(p.category))} &middot; ${escapeHTML(p.provider)}</div>
        </div>
        <span style="font-size:0.75rem;color:var(--accent-emerald);">${p.price === 0 ? 'Free' : `₹${p.price}`}</span>
      </a>`
      )
      .join('');
    dropdownEl.classList.add('open');
  };

  const handleInput = debounce(() => {
    const val = inputEl.value;
    if (clearBtn) clearBtn.hidden = !val.trim();
    updateState({ searchQuery: val }, 'search:updated');
    renderDropdown(val);
    if (typeof onSearch === 'function') onSearch(val);
  }, APP_CONFIG.searchDebounceMs);

  inputEl.addEventListener('focus', () => renderDropdown(inputEl.value));
  inputEl.addEventListener('input', handleInput);
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      saveRecentSearch(inputEl.value);
      dropdownEl.classList.remove('open');
      if (typeof onSearch === 'function') onSearch(inputEl.value);
    } else if (e.key === 'Escape') {
      dropdownEl.classList.remove('open');
    }
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      inputEl.value = '';
      clearBtn.hidden = true;
      updateState({ searchQuery: '' }, 'search:updated');
      renderDropdown('');
      if (typeof onSearch === 'function') onSearch('');
    });
  }

  dropdownEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-clear-history]')) {
      clearSearchHistory();
      renderDropdown('');
      return;
    }
    const item = e.target.closest('[data-suggest]');
    if (item) {
      const term = item.dataset.suggest;
      inputEl.value = term;
      if (clearBtn) clearBtn.hidden = false;
      saveRecentSearch(term);
      updateState({ searchQuery: term }, 'search:updated');
      dropdownEl.classList.remove('open');
      if (typeof onSearch === 'function') {
        onSearch(term);
      } else {
        window.location.href = resolvePath(`pages/explore.html?q=${encodeURIComponent(term)}`);
      }
    }
  });

  document.addEventListener('click', (e) => {
    if (!inputEl.contains(e.target) && !dropdownEl.contains(e.target)) {
      dropdownEl.classList.remove('open');
    }
  });
}

export function initDiscoveryAssistant({ pillsContainer, resultsContainer, onSelectIntent = null } = {}) {
  if (!pillsContainer) return;
  const intents = Object.keys(INTENT_MAP);

  pillsContainer.innerHTML = intents
    .map(
      (intent) =>
        `<button type="button" class="category-chip" data-intent="${escapeHTML(intent)}" style="text-transform:capitalize;">${escapeHTML(intent)}</button>`
    )
    .join('');

  pillsContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-intent]');
    if (!btn) return;
    const intent = btn.dataset.intent;

    pillsContainer.querySelectorAll('.category-chip').forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    saveRecentSearch(intent);

    const matches = searchProducts(getState().products || [], intent);
    if (typeof onSelectIntent === 'function') {
      onSelectIntent(intent, matches);
    } else if (resultsContainer) {
      resultsContainer.innerHTML = matches.length
        ? `<p style="font-size:0.875rem;color:var(--text-secondary);margin-top:0.5rem;">
             Found <strong>${matches.length}</strong> match${matches.length === 1 ? '' : 'es'} for "<strong>${escapeHTML(intent)}</strong>".
             <a href="${resolvePath(`pages/explore.html?q=${encodeURIComponent(intent)}`)}" style="color:var(--accent-emerald);margin-left:0.5rem;">View Results &rarr;</a>
           </p>`
        : `<p style="font-size:0.875rem;color:var(--text-muted);margin-top:0.5rem;">No products matched "${escapeHTML(intent)}".</p>`;
    }
  });
}
