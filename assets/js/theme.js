/**
 * INDARTH — Theme Manager (Dark / Light / System)
 */

import { APP_CONFIG, STORAGE_KEYS } from './config.js';
import { storage } from './storage.js';
import { updateState } from './state.js';

const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');

export function resolveTheme(mode) {
  if (mode === 'system') {
    return mediaQuery.matches ? 'light' : 'dark';
  }
  return mode === 'light' ? 'light' : 'dark';
}

export function getThemeMode() {
  return storage.get(STORAGE_KEYS.theme, APP_CONFIG.defaultTheme);
}

export function setThemeMode(mode) {
  const validMode = ['dark', 'light', 'system'].includes(mode) ? mode : APP_CONFIG.defaultTheme;
  storage.set(STORAGE_KEYS.theme, validMode);
  const resolved = resolveTheme(validMode);
  document.documentElement.setAttribute('data-theme', resolved);
  document.documentElement.setAttribute('data-theme-mode', validMode);
  updateState({ theme: validMode }, 'theme:changed');
  return resolved;
}

export function cycleThemeMode() {
  const order = ['dark', 'light', 'system'];
  const current = getThemeMode();
  const next = order[(order.indexOf(current) + 1) % order.length];
  return setThemeMode(next);
}

export function initThemeListener() {
  setThemeMode(getThemeMode());
  mediaQuery.addEventListener('change', () => {
    if (getThemeMode() === 'system') {
      setThemeMode('system');
    }
  });
}
