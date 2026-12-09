import React from 'react';
import { SortConfig, SortField, TelemetryEntry } from '../types/telemetry';
import { formatTimestampUtc } from '../utils/validation';
import { LoadingSpinner } from './LoadingSpinner';
import { StatusBadge } from './StatusBadge';

interface TelemetryTableProps {
  entries: TelemetryEntry[];
  loading: boolean;
  deletingId: string | null;
  sortConfig: SortConfig;
  onToggleSort: (field: SortField) => void;
  onDelete: (id: string) => void;
}

export const TelemetryTable: React.FC<TelemetryTableProps> = ({
  entries,
  loading,
  deletingId,
  sortConfig,
  onToggleSort,
  onDelete,
}) => {
  const getAriaSort = (field: SortField): 'ascending' | 'descending' | 'none' => {
    if (sortConfig.field !== field) {
      return 'none';
    }
    return sortConfig.direction === 'asc' ? 'ascending' : 'descending';
  };

  const renderSortIndicator = (field: SortField): string => {
    if (sortConfig.field !== field) {
      return '↕';
    }
    return sortConfig.direction === 'asc' ? '↑' : '↓';
  };

  if (loading && entries.length === 0) {
    return (
      <div className="table-state">
        <LoadingSpinner label="Acquiring satellite telemetry stream..." />
      </div>
    );
  }

  if (!loading && entries.length === 0) {
    return (
      <div className="table-state table-state--empty">
        <p className="table-state__title">No telemetry records match the current view.</p>
        <p className="table-state__subtitle">
          Adjust your filters or submit a new telemetry packet using the form.
        </p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      {loading && (
        <div className="table-loading-bar">
          <LoadingSpinner label="Refreshing telemetry..." />
        </div>
      )}
      <table className="telemetry-table" aria-label="Satellite telemetry records">
        <thead>
          <tr>
            <th scope="col" aria-sort={getAriaSort('satelliteId')}>
              <button
                type="button"
                className="sort-button"
                onClick={() => onToggleSort('satelliteId')}
              >
                <span>Satellite ID</span>
                <span className="sort-button__icon" aria-hidden="true">
                  {renderSortIndicator('satelliteId')}
                </span>
              </button>
            </th>
            <th scope="col" aria-sort={getAriaSort('timestamp')}>
              <button
                type="button"
                className="sort-button"
                onClick={() => onToggleSort('timestamp')}
              >
                <span>Timestamp</span>
                <span className="sort-button__icon" aria-hidden="true">
                  {renderSortIndicator('timestamp')}
                </span>
              </button>
            </th>
            <th scope="col" className="col-numeric" aria-sort={getAriaSort('altitude')}>
              <button
                type="button"
                className="sort-button sort-button--numeric"
                onClick={() => onToggleSort('altitude')}
              >
                <span>Altitude (km)</span>
                <span className="sort-button__icon" aria-hidden="true">
                  {renderSortIndicator('altitude')}
                </span>
              </button>
            </th>
            <th scope="col" className="col-numeric" aria-sort={getAriaSort('velocity')}>
              <button
                type="button"
                className="sort-button sort-button--numeric"
                onClick={() => onToggleSort('velocity')}
              >
                <span>Velocity (km/s)</span>
                <span className="sort-button__icon" aria-hidden="true">
                  {renderSortIndicator('velocity')}
                </span>
              </button>
            </th>
            <th scope="col">Health Status</th>
            <th scope="col" className="col-actions">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            const isDeleting = deletingId === entry.id;
            return (
              <tr key={entry.id}>
                <td className="cell-mono cell-sat-id">{entry.satelliteId}</td>
                <td className="cell-mono" title={entry.timestamp}>
                  {formatTimestampUtc(entry.timestamp)}
                </td>
                <td className="cell-mono col-numeric">
                  {entry.altitude.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </td>
                <td className="cell-mono col-numeric">
                  {entry.velocity.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </td>
                <td>
                  <StatusBadge status={entry.status} />
                </td>
                <td className="col-actions">
                  <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    disabled={isDeleting}
                    onClick={() => onDelete(entry.id)}
                    aria-label={`Delete telemetry for ${entry.satelliteId}`}
                  >
                    {isDeleting ? 'Deleting...' : 'Delete'}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
