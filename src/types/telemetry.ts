export interface TelemetryEntry {
  id: string;
  satelliteId: string;
  timestamp: string;
  altitude: number;
  velocity: number;
  status: string;
}

export type CreateTelemetryInput = Omit<TelemetryEntry, 'id'>;

export interface TelemetryFormValues {
  satelliteId: string;
  timestamp: string;
  altitude: string;
  velocity: string;
  status: string;
}

export type TelemetryFormErrors = Partial<Record<keyof TelemetryFormValues, string>>;

export interface TelemetryFilters {
  satelliteId: string;
  status: string;
}

export type SortField = 'timestamp' | 'altitude' | 'velocity' | 'satelliteId';
export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

export type ApiMode = 'mock' | 'live';
