const {
  isValidEpoch,
  epochToDate,
  getRelativeTime,
  cleanSelectedText
} = require('./epoch-utils.js');

describe('isValidEpoch', () => {
  describe('valid timestamps', () => {
    test('detects seconds (small value)', () => {
      const result = isValidEpoch('1609459200');
      expect(result).toEqual({ value: 1609459200, unit: 'seconds' });
    });

    test('detects seconds (zero - Unix epoch)', () => {
      const result = isValidEpoch('0');
      expect(result).toEqual({ value: 0, unit: 'seconds' });
    });

    test('detects seconds (max boundary)', () => {
      const result = isValidEpoch('4102444800');
      expect(result).toEqual({ value: 4102444800, unit: 'seconds' });
    });

    test('detects milliseconds', () => {
      const result = isValidEpoch('1609459200000');
      expect(result).toEqual({ value: 1609459200000, unit: 'milliseconds' });
    });

    test('detects milliseconds (boundary just above seconds)', () => {
      const result = isValidEpoch('4102444801');
      expect(result).toEqual({ value: 4102444801, unit: 'milliseconds' });
    });

    test('detects microseconds', () => {
      const result = isValidEpoch('1609459200000000');
      expect(result).toEqual({ value: 1609459200000000, unit: 'microseconds' });
    });

    test('detects nanoseconds', () => {
      const result = isValidEpoch('1609459200000000000');
      expect(result).toEqual({ value: 1609459200000000000, unit: 'nanoseconds' });
    });
  });

  describe('invalid timestamps', () => {
    test('rejects negative numbers', () => {
      expect(isValidEpoch('-1')).toBe(false);
    });

    test('rejects non-numeric strings', () => {
      expect(isValidEpoch('hello')).toBe(false);
    });

    test('rejects empty string', () => {
      expect(isValidEpoch('')).toBe(false);
    });

    test('rejects values exceeding nanoseconds range', () => {
      expect(isValidEpoch('9999999999999999999999')).toBe(false);
    });

    test('rejects floating point numbers', () => {
      expect(isValidEpoch('1609459200.5')).toBe(false);
    });

    test('rejects NaN', () => {
      expect(isValidEpoch('NaN')).toBe(false);
    });
  });

  describe('special characters (should be ignored)', () => {
    test('rejects timestamp with trailing letters', () => {
      expect(isValidEpoch('1609459200ms')).toBe(false);
    });

    test('rejects timestamp with leading dollar sign', () => {
      expect(isValidEpoch('$1609459200')).toBe(false);
    });

    test('rejects timestamp with hash symbol', () => {
      expect(isValidEpoch('#1609459200')).toBe(false);
    });

    test('rejects timestamp with @ symbol', () => {
      expect(isValidEpoch('@1609459200')).toBe(false);
    });

    test('rejects timestamp with parentheses', () => {
      expect(isValidEpoch('(1609459200)')).toBe(false);
    });

    test('rejects timestamp with brackets', () => {
      expect(isValidEpoch('[1609459200]')).toBe(false);
    });

    test('rejects timestamp with quotes', () => {
      expect(isValidEpoch('"1609459200"')).toBe(false);
    });

    test('rejects timestamp with single quotes', () => {
      expect(isValidEpoch("'1609459200'")).toBe(false);
    });

    test('rejects timestamp with colon (time format)', () => {
      expect(isValidEpoch('16:09:45')).toBe(false);
    });

    test('rejects timestamp with hyphen (date format)', () => {
      expect(isValidEpoch('2021-01-01')).toBe(false);
    });

    test('rejects timestamp with slash (date format)', () => {
      expect(isValidEpoch('01/01/2021')).toBe(false);
    });

    test('rejects timestamp with plus sign', () => {
      expect(isValidEpoch('+1609459200')).toBe(false);
    });

    test('rejects timestamp with percentage', () => {
      expect(isValidEpoch('1609459200%')).toBe(false);
    });

    test('rejects timestamp with asterisk', () => {
      expect(isValidEpoch('1609459200*2')).toBe(false);
    });

    test('rejects timestamp with underscore', () => {
      expect(isValidEpoch('1609_459_200')).toBe(false);
    });

    test('rejects UUID-like strings', () => {
      expect(isValidEpoch('550e8400-e29b-41d4-a716-446655440000')).toBe(false);
    });

    test('rejects hex strings', () => {
      expect(isValidEpoch('0x5fedf280')).toBe(false);
    });

    test('rejects scientific notation', () => {
      expect(isValidEpoch('1.6e9')).toBe(false);
    });

    test('rejects timestamp embedded in text', () => {
      expect(isValidEpoch('timestamp:1609459200')).toBe(false);
    });

    test('rejects timestamp with trailing px (CSS)', () => {
      expect(isValidEpoch('1609459200px')).toBe(false);
    });

    test('rejects timestamp with trailing em (CSS)', () => {
      expect(isValidEpoch('16em')).toBe(false);
    });
  });

  describe('edge cases', () => {
    test('handles string with leading zeros', () => {
      const result = isValidEpoch('0001609459200');
      expect(result).toEqual({ value: 1609459200, unit: 'seconds' });
    });

    test('handles numeric input', () => {
      const result = isValidEpoch(1609459200);
      expect(result).toEqual({ value: 1609459200, unit: 'seconds' });
    });
  });
});

describe('epochToDate', () => {
  test('converts seconds to Date', () => {
    const epochInfo = { value: 1609459200, unit: 'seconds' };
    const date = epochToDate(epochInfo);
    expect(date.toISOString()).toBe('2021-01-01T00:00:00.000Z');
  });

  test('converts milliseconds to Date', () => {
    const epochInfo = { value: 1609459200000, unit: 'milliseconds' };
    const date = epochToDate(epochInfo);
    expect(date.toISOString()).toBe('2021-01-01T00:00:00.000Z');
  });

  test('converts microseconds to Date', () => {
    const epochInfo = { value: 1609459200000000, unit: 'microseconds' };
    const date = epochToDate(epochInfo);
    expect(date.toISOString()).toBe('2021-01-01T00:00:00.000Z');
  });

  test('converts nanoseconds to Date', () => {
    const epochInfo = { value: 1609459200000000000, unit: 'nanoseconds' };
    const date = epochToDate(epochInfo);
    expect(date.toISOString()).toBe('2021-01-01T00:00:00.000Z');
  });

  test('handles Unix epoch (zero)', () => {
    const epochInfo = { value: 0, unit: 'seconds' };
    const date = epochToDate(epochInfo);
    expect(date.toISOString()).toBe('1970-01-01T00:00:00.000Z');
  });

  test('handles unknown unit (defaults to value as ms)', () => {
    const epochInfo = { value: 1609459200000, unit: 'unknown' };
    const date = epochToDate(epochInfo);
    expect(date.toISOString()).toBe('2021-01-01T00:00:00.000Z');
  });

  test('preserves millisecond precision', () => {
    const epochInfo = { value: 1609459200123, unit: 'milliseconds' };
    const date = epochToDate(epochInfo);
    expect(date.toISOString()).toBe('2021-01-01T00:00:00.123Z');
  });
});

describe('getRelativeTime', () => {
  const baseDate = new Date('2021-01-01T12:00:00Z');

  test('returns seconds ago', () => {
    const pastDate = new Date('2021-01-01T11:59:30Z');
    const result = getRelativeTime(pastDate, baseDate);
    expect(result).toBe('30 seconds ago');
  });

  test('returns minutes ago', () => {
    const pastDate = new Date('2021-01-01T11:55:00Z');
    const result = getRelativeTime(pastDate, baseDate);
    expect(result).toBe('5 minutes ago');
  });

  test('returns hours ago', () => {
    const pastDate = new Date('2021-01-01T09:00:00Z');
    const result = getRelativeTime(pastDate, baseDate);
    expect(result).toBe('3 hours ago');
  });

  test('returns days ago', () => {
    const pastDate = new Date('2020-12-29T12:00:00Z');
    const result = getRelativeTime(pastDate, baseDate);
    expect(result).toBe('3 days ago');
  });

  test('returns months ago', () => {
    const pastDate = new Date('2020-10-01T12:00:00Z');
    const result = getRelativeTime(pastDate, baseDate);
    expect(result).toBe('3 months ago');
  });

  test('returns years ago', () => {
    const pastDate = new Date('2019-01-01T12:00:00Z');
    const result = getRelativeTime(pastDate, baseDate);
    expect(result).toBe('2 years ago');
  });

  test('returns seconds from now (future date)', () => {
    const futureDate = new Date('2021-01-01T12:00:30Z');
    const result = getRelativeTime(futureDate, baseDate);
    expect(result).toBe('30 seconds from now');
  });

  test('returns minutes from now', () => {
    const futureDate = new Date('2021-01-01T12:05:00Z');
    const result = getRelativeTime(futureDate, baseDate);
    expect(result).toBe('5 minutes from now');
  });

  test('returns hours from now', () => {
    const futureDate = new Date('2021-01-01T15:00:00Z');
    const result = getRelativeTime(futureDate, baseDate);
    expect(result).toBe('3 hours from now');
  });

  test('returns days from now', () => {
    const futureDate = new Date('2021-01-04T12:00:00Z');
    const result = getRelativeTime(futureDate, baseDate);
    expect(result).toBe('3 days from now');
  });

  test('handles exact same time (0 seconds)', () => {
    const result = getRelativeTime(baseDate, baseDate);
    // When diffMs is exactly 0, it's not > 0, so suffix is "from now"
    expect(result).toBe('0 seconds from now');
  });
});

describe('cleanSelectedText', () => {
  test('removes commas from number', () => {
    expect(cleanSelectedText('1,609,459,200')).toBe('1609459200');
  });

  test('removes spaces', () => {
    expect(cleanSelectedText('1609 459 200')).toBe('1609459200');
  });

  test('removes mixed commas and spaces', () => {
    expect(cleanSelectedText('1, 609, 459, 200')).toBe('1609459200');
  });

  test('handles already clean text', () => {
    expect(cleanSelectedText('1609459200')).toBe('1609459200');
  });

  test('handles empty string', () => {
    expect(cleanSelectedText('')).toBe('');
  });

  test('removes tabs and newlines', () => {
    expect(cleanSelectedText('1609\t459\n200')).toBe('1609459200');
  });
});

describe('integration: isValidEpoch + epochToDate', () => {
  test('full conversion pipeline for seconds', () => {
    const epochInfo = isValidEpoch('1609459200');
    const date = epochToDate(epochInfo);
    expect(date.toISOString()).toBe('2021-01-01T00:00:00.000Z');
  });

  test('full conversion pipeline for milliseconds', () => {
    const epochInfo = isValidEpoch('1609459200000');
    const date = epochToDate(epochInfo);
    expect(date.toISOString()).toBe('2021-01-01T00:00:00.000Z');
  });

  test('full conversion pipeline with cleaned text', () => {
    const cleaned = cleanSelectedText('1,609,459,200');
    const epochInfo = isValidEpoch(cleaned);
    const date = epochToDate(epochInfo);
    expect(date.toISOString()).toBe('2021-01-01T00:00:00.000Z');
  });

  test('real-world timestamp: recent date in milliseconds', () => {
    const epochInfo = isValidEpoch('1704067200000'); // 2024-01-01
    const date = epochToDate(epochInfo);
    expect(date.getUTCFullYear()).toBe(2024);
    expect(date.getUTCMonth()).toBe(0); // January
    expect(date.getUTCDate()).toBe(1);
  });
});
