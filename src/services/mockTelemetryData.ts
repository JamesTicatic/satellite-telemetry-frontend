import { TelemetryEntry } from '../types/telemetry';

/**
 * Realistic orbital telemetry records (LEO, Sun-Synchronous, and GEO) used to
 * seed the Mock API out-of-the-box.
 */
export const INITIAL_MOCK_TELEMETRY: TelemetryEntry[] = [
  {
    id: 'mock-sat-001',
    satelliteId: 'ISS-ZARYA',
    timestamp: '2026-01-15T14:20:00Z',
    altitude: 418.4,
    velocity: 7.66,
    status: 'healthy',
  },
  {
    id: 'mock-sat-002',
    satelliteId: 'SENTINEL-2A',
    timestamp: '2026-01-15T14:15:30Z',
    altitude: 786.0,
    velocity: 7.45,
    status: 'healthy',
  },
  {
    id: 'mock-sat-003',
    satelliteId: 'HUBBLE-ST',
    timestamp: '2026-01-15T13:52:10Z',
    altitude: 535.2,
    velocity: 7.59,
    status: 'warning',
  },
  {
    id: 'mock-sat-004',
    satelliteId: 'STARLINK-3105',
    timestamp: '2026-01-15T14:25:45Z',
    altitude: 342.8,
    velocity: 7.71,
    status: 'critical',
  },
  {
    id: 'mock-sat-005',
    satelliteId: 'LANDSAT-9',
    timestamp: '2026-01-15T14:10:00Z',
    altitude: 705.3,
    velocity: 7.5,
    status: 'healthy',
  },
  {
    id: 'mock-sat-006',
    satelliteId: 'GOES-18',
    timestamp: '2026-01-15T14:00:00Z',
    altitude: 35786.0,
    velocity: 3.07,
    status: 'healthy',
  },
];
