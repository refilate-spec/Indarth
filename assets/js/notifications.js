/**
 * INDARTH — Centralized Toast Notification Engine
 */

import { APP_CONFIG } from './config.js';
import { escapeHTML } from './utils.js';

let containerEl = null;

function ensureContainer() {
  if (containerEl && document.body.contains(containerEl)) return containerEl;
  containerEl = document.getElementById('toast-container');
  if (!containerEl) {
    containerEl = document.createElement('div');
    containerEl.id = 'toast-container';
    containerEl.className = 'toast-container';
    containerEl.setAttribute('aria-live', 'polite');
    containerEl.setAttribute('aria-atomic', 'false');
    document.body.appendChild(containerEl);
  }
  return containerEl;
}

export function showToast(message, type = 'info', duration = APP_CONFIG.toastDurationMs) {
  const host = ensureContainer();
  const validType = ['success', 'error', 'warning', 'info'].includes(type) ? type : 'info';

  const toast = document.createElement('div');
  toast.className = `toast toast-${validType}`;
  toast.setAttribute('role', 'status');
  toast.innerHTML = `
    <span>${escapeHTML(message)}</span>
    <button type="button" class="toast-close" aria-label="Close notification">&times;</button>
  `;

  const removeToast = () => {
    if (!toast.isConnected) return;
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(12px)';
    toast.style.transition = 'opacity 160ms ease, transform 160ms ease';
    setTimeout(() => toast.remove(), 170);
  };

  toast.querySelector('.toast-close')?.addEventListener('click', removeToast);
  host.appendChild(toast);

  if (duration > 0) {
    setTimeout(removeToast, duration);
  }
  return toast;
}
