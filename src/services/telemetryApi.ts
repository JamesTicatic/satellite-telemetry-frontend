import { getApiBaseUrl } from '../config/env';
import {
  ApiMode,
  CreateTelemetryInput,
  TelemetryEntry,
  TelemetryFilters,
} from '../types/telemetry';
import { INITIAL_MOCK_TELEMETRY } from './mockTelemetryData';

export interface TelemetryApiClient {
  readonly mode: ApiMode;
  listTelemetry(filters?: Partial<TelemetryFilters>): Promise<TelemetryEntry[]>;
  createTelemetry(input: CreateTelemetryInput): Promise<TelemetryEntry>;
  deleteTelemetry(id: string): Promise<void>;
  resetMockData?(): Promise<TelemetryEntry[]>;
}

const STORAGE_KEY = 'satellite_telemetry_mock_v1';

function generateId(): string {
  if (
    typeof globalThis !== 'undefined' &&
    globalThis.crypto &&
    typeof globalThis.crypto.randomUUID === 'function'
  ) {
    return globalThis.crypto.randomUUID();
  }
  return `sat-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

function delay(ms: number): Promise<void> {
  if (ms <= 0) {
    return Promise.resolve();
  }
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Browser-side simulated API implementing GET /telemetry, POST /telemetry,
 * and DELETE /telemetry/:id with optional localStorage persistence and latency.
 */
export class MockTelemetryClient implements TelemetryApiClient {
  public readonly mode: ApiMode = 'mock';
  private entries: TelemetryEntry[];
  private readonly latencyMs: number;
  private readonly useStorage: boolean;

  constructor(options?: {
    initialEntries?: TelemetryEntry[];
    latencyMs?: number;
    useStorage?: boolean;
  }) {
    this.latencyMs = options?.latencyMs ?? 250;
    this.useStorage = options?.useStorage ?? true;
    this.entries = this.loadInitialEntries(options?.initialEntries);
  }

  private loadInitialEntries(fallback?: TelemetryEntry[]): TelemetryEntry[] {
    if (this.useStorage && typeof window !== 'undefined' && window.localStorage) {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            return parsed;
          }
        }
      } catch {
        // Ignore storage read errors and fall back to default seed data.
      }
    }
    const seed = fallback ?? INITIAL_MOCK_TELEMETRY;
    return seed.map((item) => ({ ...item }));
  }

  private persist(): void {
    if (this.useStorage && typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.entries));
      } catch {
        // Ignore storage quota/access errors.
      }
    }
  }

  async listTelemetry(filters?: Partial<TelemetryFilters>): Promise<TelemetryEntry[]> {
    await delay(this.latencyMs);
    const satQuery = filters?.satelliteId?.trim().toLowerCase();
    const statusQuery = filters?.status?.trim().toLowerCase();

    return this.entries
      .filter((entry) => {
        if (satQuery && !entry.satelliteId.toLowerCase().includes(satQuery)) {
          return false;
        }
        if (statusQuery && entry.status.toLowerCase() !== statusQuery) {
          return false;
        }
        return true;
      })
      .map((entry) => ({ ...entry }));
  }

  async createTelemetry(input: CreateTelemetryInput): Promise<TelemetryEntry> {
    await delay(this.latencyMs);
    const created: TelemetryEntry = {
      id: generateId(),
      ...input,
    };
    this.entries = [created, ...this.entries];
    this.persist();
    return { ...created };
  }

  async deleteTelemetry(id: string): Promise<void> {
    await delay(this.latencyMs);
    const index = this.entries.findIndex((entry) => entry.id === id);
    if (index === -1) {
      throw new Error(`Telemetry entry '${id}' was not found.`);
    }
    this.entries = this.entries.filter((entry) => entry.id !== id);
    this.persist();
  }

  async resetMockData(): Promise<TelemetryEntry[]> {
    await delay(this.latencyMs);
    this.entries = INITIAL_MOCK_TELEMETRY.map((item) => ({ ...item }));
    this.persist();
    return this.entries.map((item) => ({ ...item }));
  }
}

interface PaginatedApiEnvelope {
  data: TelemetryEntry[];
}

interface ApiErrorPayload {
  message?: string;
  details?: Array<{ field?: string; message?: string }>;
}

/**
 * HTTP client connecting directly to the Express REST API (satellite-telemetry-api).
 */
export class HttpTelemetryClient implements TelemetryApiClient {
  public readonly mode: ApiMode = 'live';
  private readonly baseUrl: string;

  constructor(baseUrl: string = getApiBaseUrl()) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          ...(init?.headers ?? {}),
        },
      });
    } catch {
      throw new Error(
        `Unable to reach the telemetry backend at ${this.baseUrl}. Ensure the API server is running or switch to Mock API mode.`
      );
    }

    if (!response.ok) {
      let errorMessage = `Request failed with status ${response.status}`;
      try {
        const errorBody = (await response.json()) as ApiErrorPayload;
        if (errorBody.details && errorBody.details.length > 0) {
          errorMessage = errorBody.details
            .map((d) => (d.field ? `${d.field}: ${d.message}` : d.message))
            .join('; ');
        } else if (errorBody.message) {
          errorMessage = errorBody.message;
        }
      } catch {
        // Fallback to generic HTTP status message if response is not JSON.
      }
      throw new Error(errorMessage);
    }

    if (response.status === 204) {
      return undefined as unknown as T;
    }

    return (await response.json()) as T;
  }

  async listTelemetry(filters?: Partial<TelemetryFilters>): Promise<TelemetryEntry[]> {
    const params = new URLSearchParams({ limit: '100' });
    if (filters?.status?.trim()) {
      params.set('status', filters.status.trim());
    }

    const body = await this.request<TelemetryEntry[] | PaginatedApiEnvelope>(
      `/telemetry?${params.toString()}`
    );

    const items = Array.isArray(body) ? body : body.data;
    const satQuery = filters?.satelliteId?.trim().toLowerCase();
    if (!satQuery) {
      return items;
    }
    return items.filter((item) => item.satelliteId.toLowerCase().includes(satQuery));
  }

  async createTelemetry(input: CreateTelemetryInput): Promise<TelemetryEntry> {
    return this.request<TelemetryEntry>('/telemetry', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async deleteTelemetry(id: string): Promise<void> {
    await this.request<void>(`/telemetry/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  }
}

export function createTelemetryClient(mode: ApiMode): TelemetryApiClient {
  return mode === 'live' ? new HttpTelemetryClient() : new MockTelemetryClient();
}
