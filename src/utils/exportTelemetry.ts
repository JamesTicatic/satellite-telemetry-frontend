import { TelemetryEntry } from '../types/telemetry';

/**
 * Escapes a string value for RFC 4180 CSV output and neutralizes leading
 * spreadsheet formula characters (=, +, -, @) to prevent CSV injection.
 */
function escapeCsvString(raw: string): string {
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * Serializes telemetry entries into an RFC 4180 CSV document.
 */
export function toTelemetryCsv(entries: TelemetryEntry[]): string {
  const header = 'id,satelliteId,timestamp,altitude_km,velocity_km_s,status';

  const rows = entries.map((entry) =>
    [
      escapeCsvString(entry.id),
      escapeCsvString(entry.satelliteId),
      escapeCsvString(entry.timestamp),
      String(entry.altitude),
      String(entry.velocity),
      escapeCsvString(entry.status),
    ].join(',')
  );

  return [header, ...rows].join('\n');
}

/**
 * Serializes telemetry entries into pretty-printed JSON.
 */
export function toTelemetryJson(entries: TelemetryEntry[]): string {
  return JSON.stringify(entries, null, 2);
}

function triggerFileDownload(content: string, mimeType: string, filename: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function exportDateStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

export function downloadTelemetryCsv(entries: TelemetryEntry[]): void {
  triggerFileDownload(
    toTelemetryCsv(entries),
    'text/csv;charset=utf-8;',
    `satellite-telemetry-${exportDateStamp()}.csv`
  );
}

export function downloadTelemetryJson(entries: TelemetryEntry[]): void {
  triggerFileDownload(
    toTelemetryJson(entries),
    'application/json;charset=utf-8;',
    `satellite-telemetry-${exportDateStamp()}.json`
  );
}
