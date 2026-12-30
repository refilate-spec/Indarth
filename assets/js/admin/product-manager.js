/**
 * INDARTH — Admin Product Manager
 */

import { STORAGE_KEYS } from '../config.js';
import { getState } from '../state.js';
import { generateId, slugify } from '../utils.js';
import { saveOverride } from './admin.js';
import { showToast } from '../notifications.js';

export function getAdminProducts() {
  return [...(getState().products || [])];
}

export function createProduct(input = {}) {
  const products = getAdminProducts();
  const title = String(input.title || '').trim();
  const now = new Date().toISOString().slice(0, 10);

  const newProduct = {
    id: input.id || generateId('prod'),
    slug: input.slug || slugify(title) || generateId('item'),
    title,
    category: input.category || 'digital-tools',
    provider: String(input.provider || 'INDARTH Partner').trim(),
    description: String(input.description || input.shortDescription || '').trim(),
    shortDescription: String(input.shortDescription || input.description || '').trim(),
    image: input.image || 'https://placehold.co/640x360/121216/10b981?text=INDARTH+Product',
    logo: input.logo || 'https://placehold.co/96x96/10b981/0a0a0c?text=IN',
    price: Number(input.price || 0),
    currency: input.currency || 'INR',
    commission: Number(input.commission || 0),
    commissionType: input.commissionType || 'Flat Payout',
    rating: input.rating !== '' && input.rating !== undefined ? Number(input.rating) : 0,
    popularity: Number(input.popularity || 50),
    badges: Array.isArray(input.badges)
      ? input.badges
      : String(input.badges || '')
          .split(',')
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean),
    features: Array.isArray(input.features) ? input.features : [],
    benefits: Array.isArray(input.benefits) ? input.benefits : [],
    eligibility: Array.isArray(input.eligibility) ? input.eligibility : [],
    documents: Array.isArray(input.documents) ? input.documents : [],
    fees: input.fees || 'See provider details.',
    pros: Array.isArray(input.pros) ? input.pros : [],
    cons: Array.isArray(input.cons) ? input.cons : [],
    terms: input.terms || 'Subject to provider terms.',
    keywords: Array.isArray(input.keywords)
      ? input.keywords
      : String(input.keywords || '')
          .split(',')
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean),
    destinationUrl: input.destinationUrl || 'https://example.com',
    affiliateUrl: input.affiliateUrl || input.destinationUrl || 'https://example.com',
    availability: input.availability || 'Available',
    featured: Boolean(input.featured),
    trending: Boolean(input.trending),
    isNew: Boolean(input.isNew),
    expiryDate: input.expiryDate || null,
    createdDate: now,
    updatedDate: now,
  };

  const next = [newProduct, ...products];
  saveOverride(STORAGE_KEYS.products, 'products', next, 'products:updated');
  showToast('Product added to local catalog.', 'success');
  return newProduct;
}

export function updateProduct(productId, patch = {}) {
  const products = getAdminProducts();
  const now = new Date().toISOString().slice(0, 10);
  const next = products.map((item) => {
    if (item.id !== productId) return item;
    return {
      ...item,
      ...patch,
      price: patch.price !== undefined ? Number(patch.price) : item.price,
      commission: patch.commission !== undefined ? Number(patch.commission) : item.commission,
      updatedDate: now,
    };
  });

  saveOverride(STORAGE_KEYS.products, 'products', next, 'products:updated');
  showToast('Product updated.', 'success');
  return next;
}

export function deleteProduct(productId) {
  const next = getAdminProducts().filter((item) => item.id !== productId);
  saveOverride(STORAGE_KEYS.products, 'products', next, 'products:updated');
  showToast('Product removed from local catalog.', 'info');
  return next;
}

export function duplicateProduct(productId) {
  const source = getAdminProducts().find((item) => item.id === productId);
  if (!source) return null;
  const copy = {
    ...source,
    id: generateId('prod'),
    slug: `${source.slug}-copy`,
    title: `${source.title} (Copy)`,
    createdDate: new Date().toISOString().slice(0, 10),
    updatedDate: new Date().toISOString().slice(0, 10),
  };
  const next = [copy, ...getAdminProducts()];
  saveOverride(STORAGE_KEYS.products, 'products', next, 'products:updated');
  showToast('Product duplicated.', 'success');
  return copy;
}
