// Epoch Timestamp Converter - Utility Functions

/**
 * Check if value looks like a valid epoch timestamp
 * @param {string|number} value - The value to check
 * @returns {object|false} - Object with value and unit, or false if invalid
 */
function isValidEpoch(value) {
  // Convert to string for validation
  const str = String(value);

  // Reject if contains any non-digit characters (after cleaning commas/spaces)
  if (!/^\d+$/.test(str)) return false;

  const num = parseInt(str, 10);
  if (isNaN(num) || num < 0) return false;

  // Seconds: 1970-01-01 to 2100-01-01 roughly
  if (num >= 0 && num <= 4102444800) return { value: num, unit: 'seconds' };

  // Milliseconds
  if (num >= 0 && num <= 4102444800000) return { value: num, unit: 'milliseconds' };

  // Microseconds
  if (num >= 0 && num <= 4102444800000000) return { value: num, unit: 'microseconds' };

  // Nanoseconds
  if (num >= 0 && num <= 4102444800000000000) return { value: num, unit: 'nanoseconds' };

  return false;
}

/**
 * Convert epoch to Date object
 * @param {object} epochInfo - Object with value and unit properties
 * @returns {Date} - JavaScript Date object
 */
function epochToDate(epochInfo) {
  let ms;
  switch (epochInfo.unit) {
    case 'seconds':
      ms = epochInfo.value * 1000;
      break;
    case 'milliseconds':
      ms = epochInfo.value;
      break;
    case 'microseconds':
      ms = epochInfo.value / 1000;
      break;
    case 'nanoseconds':
      ms = epochInfo.value / 1000000;
      break;
    default:
      ms = epochInfo.value;
  }
  return new Date(ms);
}

/**
 * Get relative time string (e.g., "5 minutes ago")
 * @param {Date} date - The date to compare against now
 * @param {Date} [now] - Optional "now" date for testing
 * @returns {string} - Human-readable relative time string
 */
function getRelativeTime(date, now = new Date()) {
  const diffMs = now - date;
  const diffSec = Math.floor(Math.abs(diffMs) / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffMonth = Math.floor(diffDay / 30);
  const diffYear = Math.floor(diffDay / 365);

  const suffix = diffMs > 0 ? 'ago' : 'from now';

  if (diffSec < 60) return `${diffSec} seconds ${suffix}`;
  if (diffMin < 60) return `${diffMin} minutes ${suffix}`;
  if (diffHour < 24) return `${diffHour} hours ${suffix}`;
  if (diffDay < 30) return `${diffDay} days ${suffix}`;
  if (diffMonth < 12) return `${diffMonth} months ${suffix}`;
  return `${diffYear} years ${suffix}`;
}

/**
 * Clean selected text by removing commas and whitespace
 * @param {string} text - The text to clean
 * @returns {string} - Cleaned text
 */
function cleanSelectedText(text) {
  return text.replace(/[,\s]/g, '');
}

// Export for Node.js/Jest testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    isValidEpoch,
    epochToDate,
    getRelativeTime,
    cleanSelectedText
  };
}

// Export for browser (Chrome extension)
if (typeof window !== 'undefined') {
  window.EpochUtils = {
    isValidEpoch,
    epochToDate,
    getRelativeTime,
    cleanSelectedText
  };
}
