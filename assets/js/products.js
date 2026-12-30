/**
 * INDARTH — Product Rendering Engine
 */

import { BADGE_DEFINITIONS, STORAGE_KEYS } from './config.js';
import { getState, updateState } from './state.js';
import { storage } from './storage.js';
import { escapeHTML, formatCurrency, resolvePath } from './utils.js';
import { getCategoryName } from './categories.js';
import { showToast } from './notifications.js';

export function getProductById(id) {
  return (getState().products || []).find((p) => p.id === id || p.slug === id) || null;
}

export function renderBadges(badges = []) {
  if (!Array.isArray(badges) || !badges.length) return '';
  return badges
    .slice(0, 3)
    .map((b) => {
      const key = String(b).toUpperCase();
      const def = BADGE_DEFINITIONS[key] || { label: key, className: 'badge-top' };
      return `<span class="badge ${def.className}">${escapeHTML(def.label)}</span>`;
    })
    .join('');
}

export function formatCommission(product) {
  if (!product || !product.commission || Number(product.commission) <= 0) return '';
  if (product.commissionType === 'Percent') {
    return `Earn ${product.commission}%`;
  }
  return `Earn ${formatCurrency(product.commission, product.currency)}`;
}

export function renderProductCard(product, { showCommission = true } = {}) {
  const state = getState();
  const isWishlisted = (state.wishlist || []).includes(product.id);
  const isLiked = (state.likes || []).includes(product.id);
  const detailUrl = resolvePath(`pages/product.html?id=${encodeURIComponent(product.id)}`);
  const commissionLabel = showCommission ? formatCommission(product) : '';
  const priceLabel = formatCurrency(product.price, product.currency);
  const categoryLabel = getCategoryName(product.category);
  const ctaLabel = product.price === 0 ? 'Explore Offer' : 'Get Started';

  return `
    <article class="product-card" data-product-id="${escapeHTML(product.id)}">
      <div class="card-media">
        <a href="${detailUrl}" aria-label="View details for ${escapeHTML(product.title)}">
          <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.title)}" loading="lazy" decoding="async" />
        </a>
        <div class="card-badges">${renderBadges(product.badges)}</div>
        <div class="card-quick-actions">
          <button type="button" class="card-action-btn ${isWishlisted ? 'active' : ''}" data-action="wishlist" data-id="${escapeHTML(product.id)}" aria-label="Save to wishlist" title="Wishlist">&#9825;</button>
          <button type="button" class="card-action-btn ${isLiked ? 'active' : ''}" data-action="like" data-id="${escapeHTML(product.id)}" aria-label="Like product" title="Like">&#128077;</button>
          <button type="button" class="card-action-btn" data-action="share" data-id="${escapeHTML(product.id)}" aria-label="Share product" title="Share">&#10150;</button>
        </div>
      </div>

      <div class="card-body">
        <div class="card-meta">
          <span>${escapeHTML(categoryLabel)}</span>
          ${product.rating ? `<span>&#9733; ${Number(product.rating).toFixed(1)}</span>` : ''}
        </div>
        <h3 class="card-title">
          <a href="${detailUrl}">${escapeHTML(product.title)}</a>
        </h3>
        <p class="card-desc">${escapeHTML(product.shortDescription || product.description)}</p>
        <div class="card-metrics">
          <span class="card-price">${escapeHTML(priceLabel)}</span>
          ${commissionLabel ? `<span class="card-commission">${escapeHTML(commissionLabel)}</span>` : `<span style="font-size:0.75rem;color:var(--text-muted);">${escapeHTML(product.availability || 'Available')}</span>`}
        </div>
      </div>

      <div class="card-footer">
        <button type="button" class="btn btn-secondary btn-sm" data-action="quickview" data-id="${escapeHTML(product.id)}">Quick View</button>
        <a href="${detailUrl}" class="btn btn-primary btn-sm">${escapeHTML(ctaLabel)}</a>
      </div>
    </article>
  `;
}

export function renderProductGrid(targetEl, products = [], { layout = null, emptyMessage = 'No products match your criteria.' } = {}) {
  if (!targetEl) return;
  const activeLayout = layout || getState().layout || 'grid';

  if (!products.length) {
    targetEl.innerHTML = `<div class="empty-state"><h3>Nothing found</h3><p>${escapeHTML(emptyMessage)}</p></div>`;
    return;
  }

  targetEl.innerHTML = `
    <div class="product-grid ${activeLayout === 'list' ? 'list-view' : ''}">
      ${products.map((p) => renderProductCard(p)).join('')}
    </div>
  `;

  bindCardEvents(targetEl);
}

export function bindCardEvents(rootEl) {
  if (!rootEl || rootEl.dataset.cardEventsBound === 'true') return;
  rootEl.dataset.cardEventsBound = 'true';

  rootEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    if (!id) return;

    if (action === 'wishlist') {
      const { active, items } = storage.toggleId(STORAGE_KEYS.wishlist, id);
      updateState({ wishlist: items }, 'wishlist:updated');
      btn.classList.toggle('active', active);
      showToast(active ? 'Saved to your wishlist.' : 'Removed from wishlist.', 'success');
    } else if (action === 'like') {
      const { active, items } = storage.toggleId(STORAGE_KEYS.likes, id);
      updateState({ likes: items }, 'likes:updated');
      btn.classList.toggle('active', active);
      showToast(active ? 'Product liked.' : 'Like removed.', 'info');
    } else if (action === 'quickview') {
      document.dispatchEvent(new CustomEvent('indarth:quickview', { detail: { id } }));
    } else if (action === 'share') {
      document.dispatchEvent(new CustomEvent('indarth:share', { detail: { id } }));
    }
  });
}
