/**
 * INDARTH — Share Engine
 * Native Web Share, WhatsApp, Telegram, X, and Copy Link with deep links.
 */

import { APP_CONFIG, resolvePath } from './config.js';
import { getProductById } from './products.js';
import { openModal } from './modal.js';
import { copyToClipboard, escapeHTML } from './utils.js';
import { showToast } from './notifications.js';

export function buildProductShareUrl(productId) {
  const rel = resolvePath(`pages/product.html?id=${encodeURIComponent(productId)}`);
  return new URL(rel, window.location.href).toString();
}

export async function shareProduct(productId) {
  const product = getProductById(productId);
  if (!product) {
    showToast('Unable to share: listing not found.', 'error');
    return;
  }

  const shareUrl = buildProductShareUrl(product.id);
  const shareText = `${product.title} on ${APP_CONFIG.name} — ${product.shortDescription || ''}`.trim();

  if (navigator.share) {
    try {
      await navigator.share({
        title: `${product.title} | ${APP_CONFIG.name}`,
        text: shareText,
        url: shareUrl,
      });
      showToast('Shared successfully.', 'success');
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
      // Fall back to share modal if native share is unavailable or blocked
    }
  }

  openShareModal({ title: product.title, text: shareText, url: shareUrl });
}

export function openShareModal({ title, text, url }) {
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(`${text} ${url}`.trim());

  const whatsappUrl = `https://wa.me/?text=${encodedText}`;
  const telegramUrl = `https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent(text)}`;
  const xUrl = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodeURIComponent(text)}`;

  const dialog = openModal({
    title: `Share — ${title}`,
    bodyHTML: `
      <div style="display:flex;flex-direction:column;gap:1rem;">
        <p style="font-size:0.875rem;color:var(--text-secondary);">Choose a channel or copy the direct product link:</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
          <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">WhatsApp</a>
          <a href="${telegramUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Telegram</a>
          <a href="${xUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">X (Twitter)</a>
        </div>
        <div style="display:flex;gap:0.5rem;">
          <input type="text" id="share-link-input" class="form-control" value="${escapeHTML(url)}" readonly aria-label="Share URL" />
          <button type="button" id="share-copy-btn" class="btn btn-primary btn-sm">Copy Link</button>
        </div>
      </div>
    `,
  });

  dialog.querySelector('#share-copy-btn')?.addEventListener('click', async () => {
    try {
      await copyToClipboard(url);
      showToast('Link copied to clipboard!', 'success');
    } catch {
      showToast('Could not copy link.', 'error');
    }
  });
}

document.addEventListener('indarth:share', (e) => {
  if (e.detail?.id) shareProduct(e.detail.id);
});
