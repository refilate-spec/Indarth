/**
 * INDARTH — Reusable UI Chrome & Components
 */

import { APP_CONFIG, STORAGE_KEYS, resolvePath } from './config.js';
import { storage } from './storage.js';
import { escapeHTML } from './utils.js';
import { cycleThemeMode, getThemeMode } from './theme.js';
import { getState, subscribe } from './state.js';

export function renderAnnouncementBar(targetEl, announcements = []) {
  if (!targetEl) return;
  const active = announcements.filter((a) => a.active !== false);
  if (!active.length) {
    targetEl.style.display = 'none';
    return;
  }

  targetEl.style.display = 'flex';
  const itemsHtml = active
    .map((item) => {
      const text = escapeHTML(item.text || '');
      if (item.link) {
        return `<a href="${escapeHTML(resolvePath(item.link))}" class="announcement-item">${text} &rarr;</a>`;
      }
      return `<span class="announcement-item">${text}</span>`;
    })
    .join('');

  // Duplicate track for seamless horizontal scroll
  targetEl.innerHTML = `<div class="announcement-track">${itemsHtml}${itemsHtml}</div>`;
}

export function renderHeader(targetEl, activeRoute = '') {
  if (!targetEl) return;
  const state = getState();
  const wishlistCount = (state.wishlist || []).length;
  const themeMode = getThemeMode();

  targetEl.innerHTML = `
    <div class="container header-inner">
      <a href="${resolvePath('index.html')}" class="brand-logo" aria-label="${APP_CONFIG.name} Home">
        <span class="brand-mark">IN</span>
        <span>${APP_CONFIG.name}</span>
      </a>

      <nav class="main-nav" aria-label="Primary Navigation">
        <a href="${resolvePath('index.html')}" class="nav-link ${activeRoute === 'home' ? 'active' : ''}">Home</a>
        <a href="${resolvePath('pages/explore.html')}" class="nav-link ${activeRoute === 'explore' ? 'active' : ''}">Explore</a>
        <a href="${resolvePath('pages/categories.html')}" class="nav-link ${activeRoute === 'categories' ? 'active' : ''}">Categories</a>
        <a href="${resolvePath('pages/trending.html')}" class="nav-link ${activeRoute === 'trending' ? 'active' : ''}">Trending</a>
        <a href="${resolvePath('pages/offers.html')}" class="nav-link ${activeRoute === 'offers' ? 'active' : ''}">Offers</a>
        <a href="${resolvePath('pages/activity.html')}" class="nav-link ${activeRoute === 'activity' ? 'active' : ''}">Activity</a>
        <a href="${resolvePath('admin/index.html')}" class="nav-link ${activeRoute === 'admin' ? 'active' : ''}">Admin</a>
      </nav>

      <div class="header-actions">
        <button type="button" class="icon-btn" id="theme-toggle-btn" title="Theme: ${themeMode}" aria-label="Switch color theme (current: ${themeMode})">
          <span id="theme-indicator" style="font-size:11px;font-weight:700;text-transform:uppercase;">${themeMode[0]}</span>
        </button>
        <a href="${resolvePath('pages/wishlist.html')}" class="icon-btn" aria-label="Wishlist">
          <span>&#9825;</span>
          <span class="count-dot" id="header-wishlist-count">${wishlistCount}</span>
        </a>
      </div>
    </div>
  `;

  const syncCounters = () => {
    const countEl = document.getElementById('header-wishlist-count');
    if (countEl) {
      countEl.textContent = String((getState().wishlist || []).length);
    }
    const indEl = document.getElementById('theme-indicator');
    const mode = getThemeMode();
    if (indEl) {
      indEl.textContent = mode[0].toUpperCase();
      document.getElementById('theme-toggle-btn')?.setAttribute('title', `Theme: ${mode}`);
    }
  };

  document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
    cycleThemeMode();
    syncCounters();
  });

  subscribe('wishlist:updated', syncCounters);
  subscribe('theme:changed', syncCounters);
}

export function renderMobileBottomNav(targetEl, activeRoute = '') {
  if (!targetEl) return;
  targetEl.innerHTML = `
    <a href="${resolvePath('index.html')}" class="mobile-nav-item ${activeRoute === 'home' ? 'active' : ''}">
      <span>&#8962;</span>
      <span>Home</span>
    </a>
    <a href="${resolvePath('pages/explore.html')}" class="mobile-nav-item ${activeRoute === 'explore' ? 'active' : ''}">
      <span>&#128269;</span>
      <span>Explore</span>
    </a>
    <a href="${resolvePath('pages/offers.html')}" class="mobile-nav-item ${activeRoute === 'offers' ? 'active' : ''}">
      <span>&#9733;</span>
      <span>Offers</span>
    </a>
    <a href="${resolvePath('pages/wishlist.html')}" class="mobile-nav-item ${activeRoute === 'wishlist' ? 'active' : ''}">
      <span>&#9825;</span>
      <span>Saved</span>
    </a>
    <a href="${resolvePath('pages/activity.html')}" class="mobile-nav-item ${activeRoute === 'activity' ? 'active' : ''}">
      <span>&#9201;</span>
      <span>Activity</span>
    </a>
  `;
}

export function renderFooter(targetEl) {
  if (!targetEl) return;
  const year = new Date().getFullYear();

  targetEl.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a href="${resolvePath('index.html')}" class="brand-logo">
            <span class="brand-mark">IN</span>
            <span>${APP_CONFIG.name}</span>
          </a>
          <p>${escapeHTML(APP_CONFIG.tagline)} Curated digital products, financial services, and verified partner offers.</p>
          <p style="margin-top:0.5rem;font-size:0.75rem;color:var(--text-muted);">
            Affiliate Disclosure: INDARTH may earn a commission on qualifying applications or purchases at no extra cost to you. Financial approval and returns are never guaranteed.
          </p>
        </div>

        <div class="footer-col">
          <h4>Marketplace</h4>
          <ul>
            <li><a href="${resolvePath('pages/explore.html')}">Explore All</a></li>
            <li><a href="${resolvePath('pages/categories.html')}">Categories</a></li>
            <li><a href="${resolvePath('pages/trending.html')}">Trending</a></li>
            <li><a href="${resolvePath('pages/offers.html')}">Active Offers</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>Your Space</h4>
          <ul>
            <li><a href="${resolvePath('pages/wishlist.html')}">Wishlist</a></li>
            <li><a href="${resolvePath('pages/recent.html')}">Recently Viewed</a></li>
            <li><a href="${resolvePath('pages/activity.html')}">My Activity</a></li>
            <li><a href="${resolvePath('admin/index.html')}">Admin CMS</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>Trust & Legal</h4>
          <ul>
            <li><a href="${resolvePath('pages/about.html')}">About INDARTH</a></li>
            <li><a href="${resolvePath('pages/contact.html')}">Contact Us</a></li>
            <li><a href="${resolvePath('pages/privacy.html')}">Privacy Policy</a></li>
            <li><a href="${resolvePath('pages/terms.html')}">Terms & Disclosures</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>&copy; ${year} ${APP_CONFIG.name}. All rights reserved.</span>
        <span>${escapeHTML(APP_CONFIG.tagline)}</span>
      </div>
    </div>
  `;
}

export function renderFAQSection(targetEl, faqItems = []) {
  if (!targetEl) return;
  if (!faqItems.length) {
    targetEl.innerHTML = `<div class="empty-state"><h3>No FAQs available yet</h3></div>`;
    return;
  }

  targetEl.innerHTML = `
    <div class="faq-list">
      ${faqItems
        .map(
          (item, idx) => `
        <div class="faq-item" data-faq-index="${idx}">
          <button type="button" class="faq-trigger" aria-expanded="false">
            <span>${escapeHTML(item.question)}</span>
            <span class="faq-icon">+</span>
          </button>
          <div class="faq-answer">${escapeHTML(item.answer)}</div>
        </div>
      `
        )
        .join('')}
    </div>
  `;

  targetEl.addEventListener('click', (e) => {
    const trigger = e.target.closest('.faq-trigger');
    if (!trigger) return;
    const item = trigger.closest('.faq-item');
    const isOpen = item.classList.toggle('open');
    trigger.setAttribute('aria-expanded', String(isOpen));
    const icon = trigger.querySelector('.faq-icon');
    if (icon) icon.textContent = isOpen ? '−' : '+';
  });
}

export function buildSectionHeader(title, subtitle = '', viewAllHref = '') {
  return `
    <div class="section-header">
      <div>
        <h2 class="section-title">${escapeHTML(title)}</h2>
        ${subtitle ? `<p class="section-subtitle">${escapeHTML(subtitle)}</p>` : ''}
      </div>
      ${
        viewAllHref
          ? `<a href="${escapeHTML(resolvePath(viewAllHref))}" class="btn btn-secondary btn-sm">View All &rarr;</a>`
          : ''
      }
    </div>
  `;
}
