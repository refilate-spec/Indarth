/**
 * INDARTH — Admin Settings Manager
 */

import { STORAGE_KEYS } from '../config.js';
import { getState } from '../state.js';
import { saveOverride } from './admin.js';
import { showToast } from '../notifications.js';

export function getAdminSettings() {
  return { ...(getState().settings || {}) };
}

export function updateAdminSettings(partial = {}) {
  const next = { ...getAdminSettings(), ...partial };
  saveOverride(STORAGE_KEYS.settings, 'settings', next, 'settings:updated');
  showToast('Settings saved locally.', 'success');
  return next;
}
