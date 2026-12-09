import { TelemetryEntry } from '../src/types/telemetry';
import { toTelemetryCsv, toTelemetryJson } from '../src/utils/exportTelemetry';

describe('telemetry export utilities', () => {
  const sample: TelemetryEntry[] = [
    {
      id: 'exp-1',
      satelliteId: 'ISS-ZARYA',
      timestamp: '2026-01-15T10:00:00Z',
      altitude: 418.4,
      velocity: 7.66,
      status: 'healthy',
    },
    {
      id: 'exp-2',
      satelliteId: '=FORMULA,TEST',
      timestamp: '2026-01-15T11:00:00Z',
      altitude: 35786,
      velocity: 3.07,
      status: 'warning',
    },
  ];

  it('serializes CSV accurately and neutralizes CSV formula injection', () => {
    const csv = toTelemetryCsv(sample);
    const lines = csv.split('\n');

    expect(lines[0]).toBe('id,satelliteId,timestamp,altitude_km,velocity_km_s,status');
    expect(lines[1]).toBe('exp-1,ISS-ZARYA,2026-01-15T10:00:00Z,418.4,7.66,healthy');
    expect(lines[2]).toBe(
      'exp-2,"\'=FORMULA,TEST",2026-01-15T11:00:00Z,35786,3.07,warning'
    );
  });

  it('serializes JSON matching the telemetry entries', () => {
    const parsed = JSON.parse(toTelemetryJson(sample));

    expect(parsed).toEqual(sample);
  });
});
