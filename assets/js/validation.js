/**
 * INDARTH — Client-Side Validation Helpers
 */

export function isValidEmail(email = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

export function isValidHttpUrl(url = '') {
  try {
    const parsed = new URL(String(url).trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateContactForm({ name = '', email = '', subject = '', message = '' } = {}) {
  const errors = [];
  if (String(name).trim().length < 2) {
    errors.push('Please enter your name (at least 2 characters).');
  }
  if (!isValidEmail(email)) {
    errors.push('Please enter a valid email address.');
  }
  if (String(subject).trim().length < 3) {
    errors.push('Please enter a subject.');
  }
  if (String(message).trim().length < 10) {
    errors.push('Please enter a message of at least 10 characters.');
  }
  return { valid: errors.length === 0, errors };
}
