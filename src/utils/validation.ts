import {
  CreateTelemetryInput,
  TelemetryFormErrors,
  TelemetryFormValues,
} from '../types/telemetry';

const ISO_8601_DATETIME_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,9})?(?:Z|([+-])(\d{2}):(\d{2}))$/;

/**
 * Validates that a string is a full ISO 8601 datetime with timezone and a real calendar date.
 */
export function isValidIso8601DateTime(value: string): boolean {
  const match = ISO_8601_DATETIME_REGEX.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const offsetHours = match[8] !== undefined ? Number(match[8]) : 0;
  const offsetMinutes = match[9] !== undefined ? Number(match[9]) : 0;

  if (month < 1 || month > 12) {
    return false;
  }

  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day < 1 || day > daysInMonth) {
    return false;
  }

  if (hour > 23 || minute > 59 || second > 59) {
    return false;
  }

  if (offsetHours > 23 || offsetMinutes > 59) {
    return false;
  }

  return !Number.isNaN(Date.parse(value));
}

export type FormValidationResult =
  | { valid: true; payload: CreateTelemetryInput }
  | { valid: false; errors: TelemetryFormErrors };

/**
 * Validates user form input prior to sending POST /telemetry to the backend or mock API.
 */
export function validateTelemetryForm(values: TelemetryFormValues): FormValidationResult {
  const errors: TelemetryFormErrors = {};

  const satelliteId = values.satelliteId.trim();
  if (!satelliteId) {
    errors.satelliteId = 'Satellite ID is required.';
  }

  const timestamp = values.timestamp.trim();
  if (!timestamp) {
    errors.timestamp = 'Timestamp is required.';
  } else if (!isValidIso8601DateTime(timestamp)) {
    errors.timestamp = 'Must be a valid ISO 8601 datetime (e.g., 2026-01-15T10:30:00Z).';
  }

  const altitudeRaw = values.altitude.trim();
  const altitudeNum = Number(altitudeRaw);
  if (!altitudeRaw) {
    errors.altitude = 'Altitude is required.';
  } else if (!Number.isFinite(altitudeNum) || altitudeNum <= 0) {
    errors.altitude = 'Altitude must be a positive number.';
  }

  const velocityRaw = values.velocity.trim();
  const velocityNum = Number(velocityRaw);
  if (!velocityRaw) {
    errors.velocity = 'Velocity is required.';
  } else if (!Number.isFinite(velocityNum) || velocityNum <= 0) {
    errors.velocity = 'Velocity must be a positive number.';
  }

  const status = values.status.trim();
  if (!status) {
    errors.status = 'Health status is required.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    payload: {
      satelliteId,
      timestamp,
      altitude: altitudeNum,
      velocity: velocityNum,
      status,
    },
  };
}

/**
 * Formats an ISO 8601 timestamp into a readable UTC ground-station string.
 */
export function formatTimestampUtc(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return iso;
  }
  return parsed.toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, ' UTC');
}
