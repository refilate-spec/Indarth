/**
 * INDARTH — Offer Engine
 * Evaluates offer validity, expiry status, and featured/exclusive groupings.
 */

import { getState } from './state.js';
import { isExpired, isExpiringSoon } from './utils.js';

export function getOfferStatusBadge(offer) {
  if (!offer) return { status: 'active', label: 'ACTIVE', badgeClass: 'badge-top' };
  if (offer.expiryDate && isExpired(offer.expiryDate)) {
    return { status: 'expired', label: 'EXPIRED', badgeClass: 'badge-hot' };
  }
  if (offer.expiryDate && isExpiringSoon(offer.expiryDate, 7)) {
    return { status: 'expiring_soon', label: 'EXPIRING SOON', badgeClass: 'badge-trending' };
  }
  if (offer.limited) {
    return { status: 'limited', label: 'LIMITED OFFER', badgeClass: 'badge-exclusive' };
  }
  return { status: 'active', label: 'ACTIVE OFFER', badgeClass: 'badge-top' };
}

export function getAllOffers() {
  return getState().offers || [];
}

export function getFeaturedOffers() {
  return getAllOffers().filter((o) => o.featured && (!o.expiryDate || !isExpired(o.expiryDate)));
}

export function getExclusiveOffers() {
  return getAllOffers().filter((o) => o.exclusive && (!o.expiryDate || !isExpired(o.expiryDate)));
}
