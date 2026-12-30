/**
 * INDARTH — Modal & Quick View Engine
 */

import { STORAGE_KEYS } from './config.js';
import { getState, updateState } from './state.js';
import { storage } from './storage.js';
import { escapeHTML, formatCurrency, resolvePath } from './utils.js';
import { getCategoryName } from './categories.js';
import { formatCommission, getProductById, renderBadges } from './products.js';
import { showToast } from './notifications.js';

let activeModalEl = null;

function ensureModalHost() {
  let host = document.getElementById('indarth-modal-backdrop');
  if (!host) {
    host = document.createElement('div');
    host.id = 'indarth-modal-backdrop';
    host.className = 'modal-backdrop';
    host.setAttribute('role', 'dialog');
    host.setAttribute('aria-modal', 'true');
    host.innerHTML = `<div class="modal-dialog" id="indarth-modal-dialog"></div>`;
    document.body.appendChild(host);

    host.addEventListener('click', (e) => {
      if (e.target === host) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && host.classList.contains('open')) {
        closeModal();
      }
    });
  }
  activeModalEl = host;
  return host;
}

export function openModal({ title = '', bodyHTML = '', footerHTML = '' } = {}) {
  const host = ensureModalHost();
  const dialog = host.querySelector('#indarth-modal-dialog');

  dialog.innerHTML = `
    <div class="modal-header">
      <h2 style="font-size:1.15rem;">${escapeHTML(title)}</h2>
      <button type="button" class="icon-btn" id="modal-close-btn" aria-label="Close modal">&times;</button>
    </div>
    <div class="modal-body">${bodyHTML}</div>
    ${footerHTML ? `<div class="modal-footer">${footerHTML}</div>` : ''}
  `;

  dialog.querySelector('#modal-close-btn')?.addEventListener('click', closeModal);
  host.classList.add('open');
  document.body.style.overflow = 'hidden';
  return dialog;
}

export function closeModal() {
  if (!activeModalEl) return;
  activeModalEl.classList.remove('open');
  document.body.style.overflow = '';
}

export function openQuickView(productId) {
  const product = getProductById(productId);
  if (!product) {
    showToast('Product details could not be found.', 'error');
    return;
  }

  const state = getState();
  const isWishlisted = (state.wishlist || []).includes(product.id);
  const detailUrl = resolvePath(`pages/product.html?id=${encodeURIComponent(product.id)}`);
  const commissionLabel = formatCommission(product);

  const benefitsHtml = (product.benefits || [])
    .slice(0, 4)
    .map((b) => `<li>${escapeHTML(b)}</li>`)
    .join('');

  const dialog = openModal({
    title: product.title,
    bodyHTML: `
      <div style="display:grid;gap:1rem;">
        <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.title)}" style="width:100%;border-radius:12px;aspect-ratio:16/9;object-fit:cover;" />
        <div style="display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;justify-content:space-between;">
          <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">${renderBadges(product.badges)}</div>
          <span style="font-size:0.8rem;color:var(--text-muted);">${escapeHTML(getCategoryName(product.category))} &middot; ${escapeHTML(product.provider)}</span>
        </div>
        <p style="font-size:0.9375rem;color:var(--text-secondary);">${escapeHTML(product.description)}</p>
        <div style="display:flex;gap:1rem;align-items:center;flex-wrap:wrap;padding:0.75rem;border-radius:10px;background:var(--bg-card);border:1px solid var(--border-subtle);">
          <div>
            <div style="font-size:0.72rem;color:var(--text-muted);">Customer Price</div>
            <div style="font-weight:700;font-size:1.1rem;">${escapeHTML(formatCurrency(product.price, product.currency))}</div>
          </div>
          ${
            commissionLabel
              ? `<div>
                   <div style="font-size:0.72rem;color:var(--text-muted);">Partner Commission</div>
                   <div style="font-weight:700;color:var(--accent-emerald);">${escapeHTML(commissionLabel)}</div>
                 </div>`
              : ''
          }
          <div style="margin-left:auto;">
            <span class="badge badge-verified">${escapeHTML(product.availability || 'Available')}</span>
          </div>
        </div>
        ${
          benefitsHtml
            ? `<div>
                 <h3 style="font-size:0.95rem;margin-bottom:0.4rem;">Key Benefits</h3>
                 <ul style="padding-left:1.25rem;font-size:0.875rem;color:var(--text-secondary);display:grid;gap:0.25rem;">${benefitsHtml}</ul>
               </div>`
            : ''
        }
      </div>
    `,
    footerHTML: `
      <button type="button" class="btn btn-secondary btn-sm" id="qv-wishlist-btn">${isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}</button>
      <button type="button" class="btn btn-secondary btn-sm" id="qv-share-btn">Share</button>
      <a href="${detailUrl}" class="btn btn-primary btn-sm">Full Details &rarr;</a>
    `,
  });

  dialog.querySelector('#qv-wishlist-btn')?.addEventListener('click', (e) => {
    const { active, items } = storage.toggleId(STORAGE_KEYS.wishlist, product.id);
    updateState({ wishlist: items }, 'wishlist:updated');
    e.currentTarget.textContent = active ? 'Saved in Wishlist' : 'Save to Wishlist';
    showToast(active ? 'Saved to your wishlist.' : 'Removed from wishlist.', 'success');
  });

  dialog.querySelector('#qv-share-btn')?.addEventListener('click', () => {
    document.dispatchEvent(new CustomEvent('indarth:share', { detail: { id: product.id } }));
  });
}

// Listen globally for quickview triggers from any product card
document.addEventListener('indarth:quickview', (e) => {
  if (e.detail?.id) openQuickView(e.detail.id);
});
