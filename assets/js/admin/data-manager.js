/**
 * INDARTH — Admin Data & Backup Manager
 */

import { STORAGE_KEYS } from '../config.js';
import { storage } from '../storage.js';
import { saveOverride, resetDatasetFromJson } from './admin.js';
import { showToast } from '../notifications.js';

const REQUIRED_PRODUCT_FIELDS = ['id', 'title', 'category', 'provider'];

export function validateProductsArray(data) {
  const issues = [];
  if (!Array.isArray(data)) {
    return { valid: false, count: 0, issues: ['Root value must be a JSON array of products.'] };
  }

  data.forEach((item, index) => {
    if (!item || typeof item !== 'object') {
      issues.push(`Item #${index + 1} is not a valid object.`);
      return;
    }
    REQUIRED_PRODUCT_FIELDS.forEach((field) => {
      if (!item[field] || String(item[field]).trim() === '') {
        issues.push(`Item #${index + 1} (${item.title || 'untitled'}) missing required field "${field}".`);
      }
    });
  });

  return { valid: issues.length === 0, count: data.length, issues };
}

export function exportJSONFile(filename, payloadObj) {
  const blob = new Blob([JSON.stringify(payloadObj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast(`Exported ${filename}.`, 'success');
}

export function importProductsJSON(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    showToast('Invalid JSON syntax.', 'error');
    return { valid: false, issues: ['Invalid JSON syntax.'] };
  }

  const targetArray = Array.isArray(parsed) ? parsed : parsed?.products;
  const check = validateProductsArray(targetArray);
  if (!check.valid) {
    showToast('Validation found missing fields or errors.', 'warning');
    return check;
  }

  saveOverride(STORAGE_KEYS.products, 'products', targetArray, 'products:updated');
  showToast(`Imported ${targetArray.length} products into LocalStorage override.`, 'success');
  return check;
}

export function createFullBackup() {
  const snap = storage.exportAll();
  exportJSONFile(`indarth-backup-${new Date().toISOString().slice(0, 10)}.json`, snap);
}

export async function resetAllToDefaults() {
  await Promise.all([
    resetDatasetFromJson('products'),
    resetDatasetFromJson('categories'),
    resetDatasetFromJson('offers'),
    resetDatasetFromJson('settings'),
  ]);
  showToast('Reset all datasets to default JSON files.', 'info');
}
