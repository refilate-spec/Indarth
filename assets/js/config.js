/**
 * INDARTH — Global Configuration
 * Single source of truth for app metadata, paths, storage keys, and rules.
 */

export const APP_CONFIG = {
  name: 'INDARTH',
  tagline: 'Discover More. Explore Better. Get More.',
  version: '1.0.0',
  storageVersion: 1,
  defaultTheme: 'dark', // 'dark' | 'light' | 'system'
  defaultLayout: 'grid', // 'grid' | 'list'
  defaultCurrency: 'INR',
  currencySymbol: '₹',
  maxRecentViews: 30,
  maxRecentSearches: 15,
  maxActivityLog: 100,
  searchDebounceMs: 220,
  toastDurationMs: 3600,
};

export const STORAGE_KEYS = {
  theme: 'indarth_theme',
  wishlist: 'indarth_wishlist',
  likes: 'indarth_likes',
  recentViews: 'indarth_recent_views',
  recentSearches: 'indarth_recent_searches',
  recentCategories: 'indarth_recent_categories',
  priceWatch: 'indarth_price_watch',
  userActivity: 'indarth_user_activity',
  layout: 'indarth_layout',
  products: 'indarth_products',
  categories: 'indarth_categories',
  offers: 'indarth_offers',
  settings: 'indarth_settings',
  meta: 'indarth_meta',
};

export const DATA_FILES = {
  products: 'data/products.json',
  categories: 'data/categories.json',
  offers: 'data/offers.json',
  announcements: 'data/announcements.json',
  banners: 'data/banners.json',
  faq: 'data/faq.json',
  settings: 'data/settings.json',
};

export const BADGE_DEFINITIONS = {
  PRO: { label: 'PRO', className: 'badge-pro' },
  NEW: { label: 'NEW', className: 'badge-new' },
  TRENDING: { label: 'TRENDING', className: 'badge-trending' },
  TOP: { label: 'TOP', className: 'badge-top' },
  HOT: { label: 'HOT', className: 'badge-hot' },
  FEATURED: { label: 'FEATURED', className: 'badge-featured' },
  EXCLUSIVE: { label: 'EXCLUSIVE', className: 'badge-exclusive' },
  FREE: { label: 'FREE', className: 'badge-free' },
  VERIFIED: { label: 'VERIFIED', className: 'badge-verified' },
};

export const INTENT_MAP = {
  'zero balance': ['zero balance', 'no minimum balance', 'savings account', '0 balance'],
  'high commission': ['commission', 'earn', 'affiliate', 'payout', 'referral'],
  'free tools': ['free', 'no cost', 'open source', 'digital tools'],
  'low fees': ['low fee', 'zero fee', 'lifetime free', 'no annual fee'],
  'credit cards': ['credit card', 'rewards', 'cashback', 'lounge'],
  'beginner friendly': ['beginner', 'easy', 'simple', 'starter', 'student'],
  'business tools': ['business', 'saas', 'invoice', 'hosting', 'crm', 'productivity'],
  'investment': ['demat', 'mutual fund', 'stocks', 'sip', 'investment', 'etf'],
  'online income': ['commission', 'affiliate', 'earn', 'income', 'freelance'],
  'premium software': ['pro', 'software', 'saas', 'subscription', 'cloud'],
  'no joining fee': ['lifetime free', 'zero joining', 'no joining fee', 'waived'],
  'digital banking': ['savings', 'upi', 'net banking', 'digital bank', 'neo bank'],
};

/**
 * Resolves the relative prefix to the project root from any nested HTML file.
 * Works safely on GitHub Pages subpaths and Cloudflare Pages root paths.
 */
export function getBasePath() {
  const path = window.location.pathname.replace(/\\/g, '/');
  if (/\/(pages|admin)\/[^/]*$/.test(path) || /\/(pages|admin)\/$/.test(path)) {
    return '../';
  }
  return './';
}

/**
 * Builds a safe relative URL from the current page to a project-root path.
 * @param {string} targetPath - Path relative to project root (e.g. 'pages/explore.html')
 */
export function resolvePath(targetPath) {
  const base = getBasePath();
  const clean = targetPath.replace(/^\/+/, '').replace(/^\.\//, '');
  return `${base}${clean}`;
}
