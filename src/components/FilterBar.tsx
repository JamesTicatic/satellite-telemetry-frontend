import React from 'react';
import { TelemetryFilters } from '../types/telemetry';

interface FilterBarProps {
  filters: TelemetryFilters;
  availableStatuses: string[];
  totalCount: number;
  visibleCount: number;
  loading: boolean;
  onFiltersChange: (next: TelemetryFilters) => void;
  onClear: () => void;
  onRefresh: () => void;
  onExportCsv?: () => void;
  onExportJson?: () => void;
}

const DEFAULT_STATUSES = ['healthy', 'warning', 'critical'];

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  availableStatuses,
  totalCount,
  visibleCount,
  loading,
  onFiltersChange,
  onClear,
  onRefresh,
  onExportCsv,
  onExportJson,
}) => {
  const statusOptions = Array.from(
    new Set([...DEFAULT_STATUSES, ...availableStatuses.map((s) => s.toLowerCase())])
  );

  const hasActiveFilters =
    filters.satelliteId.trim().length > 0 || filters.status.trim().length > 0;

  return (
    <div className="filter-bar" aria-label="Telemetry filters">
      <div className="filter-bar__controls">
        <div className="form-group form-group--inline">
          <label htmlFor="filter-satellite-id" className="form-label">
            Filter Satellite ID
          </label>
          <input
            id="filter-satellite-id"
            type="text"
            className="form-input"
            placeholder="e.g., ISS-ZARYA or SENTINEL"
            value={filters.satelliteId}
            onChange={(e) =>
              onFiltersChange({ ...filters, satelliteId: e.target.value })
            }
          />
        </div>

        <div className="form-group form-group--inline">
          <label htmlFor="filter-status" className="form-label">
            Filter Health Status
          </label>
          <select
            id="filter-status"
            className="form-select"
            value={filters.status}
            onChange={(e) => onFiltersChange({ ...filters, status: e.target.value })}
          >
            <option value="">All Statuses</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="filter-bar__meta">
        <span className="filter-bar__count">
          Showing <strong>{visibleCount}</strong> of <strong>{totalCount}</strong> records
        </span>
        {hasActiveFilters && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={onClear}>
            Clear Filters
          </button>
        )}
        {onExportCsv && (
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={onExportCsv}
            disabled={visibleCount === 0}
          >
            Export CSV
          </button>
        )}
        {onExportJson && (
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={onExportJson}
            disabled={visibleCount === 0}
          >
            Export JSON
          </button>
        )}
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={onRefresh}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
    </div>
  );
};
