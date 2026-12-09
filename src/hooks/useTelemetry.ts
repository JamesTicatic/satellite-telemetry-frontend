import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getDefaultApiMode } from '../config/env';
import { createTelemetryClient, TelemetryApiClient } from '../services/telemetryApi';
import {
  ApiMode,
  CreateTelemetryInput,
  SortConfig,
  SortField,
  TelemetryEntry,
  TelemetryFilters,
} from '../types/telemetry';

export interface UseTelemetryOptions {
  initialClient?: TelemetryApiClient;
  initialMode?: ApiMode;
}

export function useTelemetry(options?: UseTelemetryOptions) {
  const [apiMode, setApiModeState] = useState<ApiMode>(
    options?.initialClient?.mode ?? options?.initialMode ?? getDefaultApiMode()
  );

  const injectedClientRef = useRef<TelemetryApiClient | undefined>(options?.initialClient);

  const client = useMemo<TelemetryApiClient>(() => {
    if (injectedClientRef.current && injectedClientRef.current.mode === apiMode) {
      return injectedClientRef.current;
    }
    return createTelemetryClient(apiMode);
  }, [apiMode]);

  const [entries, setEntries] = useState<TelemetryEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<TelemetryFilters>({
    satelliteId: '',
    status: '',
  });

  const [sortConfig, setSortConfig] = useState<SortConfig>({
    field: 'timestamp',
    direction: 'desc',
  });

  const fetchTelemetry = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await client.listTelemetry();
      setEntries(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load satellite telemetry data.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [client]);

  useEffect(() => {
    void fetchTelemetry();
  }, [fetchTelemetry]);

  const setApiMode = useCallback((nextMode: ApiMode) => {
    injectedClientRef.current = undefined;
    setError(null);
    setApiModeState(nextMode);
  }, []);

  const addEntry = useCallback(
    async (input: CreateTelemetryInput): Promise<boolean> => {
      setSubmitting(true);
      setError(null);
      try {
        const created = await client.createTelemetry(input);
        setEntries((prev) => [created, ...prev]);
        return true;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to add telemetry entry.';
        setError(message);
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [client]
  );

  const deleteEntry = useCallback(
    async (id: string): Promise<boolean> => {
      setDeletingId(id);
      setError(null);
      try {
        await client.deleteTelemetry(id);
        setEntries((prev) => prev.filter((item) => item.id !== id));
        return true;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to delete telemetry entry.';
        setError(message);
        return false;
      } finally {
        setDeletingId(null);
      }
    },
    [client]
  );

  const resetDemoData = useCallback(async () => {
    if (!client.resetMockData) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const restored = await client.resetMockData();
      setEntries(restored);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to reset demo telemetry data.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [client]);

  const toggleSort = useCallback((field: SortField) => {
    setSortConfig((prev) => {
      if (prev.field === field) {
        return {
          field,
          direction: prev.direction === 'asc' ? 'desc' : 'asc',
        };
      }
      return {
        field,
        direction: field === 'satelliteId' ? 'asc' : 'desc',
      };
    });
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({ satelliteId: '', status: '' });
  }, []);

  const dismissError = useCallback(() => {
    setError(null);
  }, []);

  const visibleEntries = useMemo(() => {
    const satQuery = filters.satelliteId.trim().toLowerCase();
    const statusQuery = filters.status.trim().toLowerCase();

    const filtered = entries.filter((entry) => {
      if (satQuery && !entry.satelliteId.toLowerCase().includes(satQuery)) {
        return false;
      }
      if (statusQuery && entry.status.toLowerCase() !== statusQuery) {
        return false;
      }
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;
      switch (sortConfig.field) {
        case 'timestamp': {
          const timeA = Date.parse(a.timestamp);
          const timeB = Date.parse(b.timestamp);
          comparison =
            !Number.isNaN(timeA) && !Number.isNaN(timeB)
              ? timeA - timeB
              : a.timestamp.localeCompare(b.timestamp);
          break;
        }
        case 'altitude':
          comparison = a.altitude - b.altitude;
          break;
        case 'velocity':
          comparison = a.velocity - b.velocity;
          break;
        case 'satelliteId':
          comparison = a.satelliteId.localeCompare(b.satelliteId);
          break;
      }
      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [entries, filters, sortConfig]);

  const stats = useMemo(() => {
    let healthy = 0;
    let warning = 0;
    let critical = 0;
    for (const entry of entries) {
      const s = entry.status.toLowerCase();
      if (s === 'healthy') healthy += 1;
      else if (s === 'warning') warning += 1;
      else if (s === 'critical') critical += 1;
    }
    return {
      total: entries.length,
      healthy,
      warning,
      critical,
    };
  }, [entries]);

  return {
    apiMode,
    setApiMode,
    entries,
    visibleEntries,
    stats,
    loading,
    submitting,
    deletingId,
    error,
    dismissError,
    filters,
    setFilters,
    clearFilters,
    sortConfig,
    toggleSort,
    refresh: fetchTelemetry,
    addEntry,
    deleteEntry,
    resetDemoData: client.resetMockData ? resetDemoData : undefined,
  };
}
