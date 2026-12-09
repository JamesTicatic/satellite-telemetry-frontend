import {
  formatTimestampUtc,
  isValidIso8601DateTime,
  validateTelemetryForm,
} from '../src/utils/validation';

describe('validation utilities', () => {
  describe('isValidIso8601DateTime', () => {
    it('accepts valid ISO 8601 timestamps with timezone', () => {
      expect(isValidIso8601DateTime('2026-01-15T10:30:00Z')).toBe(true);
      expect(isValidIso8601DateTime('2026-01-15T10:30:00.250Z')).toBe(true);
      expect(isValidIso8601DateTime('2026-01-15T10:30:00+02:00')).toBe(true);
      expect(isValidIso8601DateTime('2024-02-29T23:59:59Z')).toBe(true);
    });

    it('rejects invalid formats and impossible calendar dates', () => {
      expect(isValidIso8601DateTime('2026-01-15')).toBe(false);
      expect(isValidIso8601DateTime('2026-01-15T10:30:00')).toBe(false);
      expect(isValidIso8601DateTime('2026-02-30T10:30:00Z')).toBe(false);
      expect(isValidIso8601DateTime('2026-02-29T10:30:00Z')).toBe(false);
      expect(isValidIso8601DateTime('invalid')).toBe(false);
    });
  });

  describe('validateTelemetryForm', () => {
    it('parses and trims valid form inputs into a typed payload', () => {
      const result = validateTelemetryForm({
        satelliteId: '  SAT-900  ',
        timestamp: '2026-01-15T10:30:00Z',
        altitude: '540.5',
        velocity: '7.66',
        status: 'healthy',
      });

      expect(result).toEqual({
        valid: true,
        payload: {
          satelliteId: 'SAT-900',
          timestamp: '2026-01-15T10:30:00Z',
          altitude: 540.5,
          velocity: 7.66,
          status: 'healthy',
        },
      });
    });

    it('returns field errors when values are missing or non-positive', () => {
      const result = validateTelemetryForm({
        satelliteId: '   ',
        timestamp: '2026-02-30T10:00:00Z',
        altitude: '0',
        velocity: '-3.5',
        status: 'healthy',
      });

      expect(result.valid).toBe(false);
      if (!result.valid) {
        expect(result.errors.satelliteId).toBeDefined();
        expect(result.errors.timestamp).toBeDefined();
        expect(result.errors.altitude).toMatch(/positive/i);
        expect(result.errors.velocity).toMatch(/positive/i);
      }
    });
  });

  describe('formatTimestampUtc', () => {
    it('formats ISO strings into readable UTC timestamps', () => {
      expect(formatTimestampUtc('2026-01-15T10:30:00Z')).toBe('2026-01-15 10:30:00 UTC');
    });
  });
});
