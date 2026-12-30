/**
 * INDARTH — Admin Offer Manager
 */

import { STORAGE_KEYS } from '../config.js';
import { getState } from '../state.js';
import { generateId } from '../utils.js';
import { saveOverride } from './admin.js';
import { showToast } from '../notifications.js';

export function getAdminOffers() {
  return [...(getState().offers || [])];
}

export function addOffer(input = {}) {
  const offer = {
    id: generateId('off'),
    title: String(input.title || '').trim(),
    provider: String(input.provider || 'Partner').trim(),
    productId: input.productId || null,
    summary: String(input.summary || '').trim(),
    highlight: String(input.highlight || '').trim(),
    commissionInfo: String(input.commissionInfo || '').trim(),
    terms: String(input.terms || 'Subject to provider terms.').trim(),
    featured: Boolean(input.featured),
    exclusive: Boolean(input.exclusive),
    limited: Boolean(input.limited),
    expiryDate: input.expiryDate || null,
    updatedDate: new Date().toISOString().slice(0, 10),
    url: input.url || 'https://example.com',
  };

  const next = [offer, ...getAdminOffers()];
  saveOverride(STORAGE_KEYS.offers, 'offers', next, 'offers:updated');
  showToast('Offer added.', 'success');
  return offer;
}

export function deleteOffer(offerId) {
  const next = getAdminOffers().filter((o) => o.id !== offerId);
  saveOverride(STORAGE_KEYS.offers, 'offers', next, 'offers:updated');
  showToast('Offer deleted.', 'info');
  return next;
}
