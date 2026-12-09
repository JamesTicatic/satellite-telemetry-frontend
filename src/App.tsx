import React, { useMemo } from 'react';
import { ErrorBanner } from './components/ErrorBanner';
import { FilterBar } from './components/FilterBar';
import { TelemetryForm } from './components/TelemetryForm';
import { TelemetryTable } from './components/TelemetryTable';
import { getApiBaseUrl } from './config/env';
import { useTelemetry } from './hooks/useTelemetry';
import { TelemetryApiClient } from './services/telemetryApi';
import {
  downloadTelemetryCsv,
  downloadTelemetryJson,
} from './utils/exportTelemetry';

export interface AppProps {
  client?: TelemetryApiClient;
}

export const App: React.FC<AppProps> = ({ client }) => {
  const {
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
    refresh,
    addEntry,
    deleteEntry,
    resetDemoData,
  } = useTelemetry({ initialClient: client });

  const availableStatuses = useMemo(
    () => entries.map((entry) => entry.status),
    [entries]
  );

  return (
    <div className="dashboard-shell">
      <header className="topbar">
        <div className="topbar__brand">
          <div className="topbar__emblem" aria-hidden="true">
            ◎
          </div>
          <div>
            <h1 className="topbar__title">Satellite Telemetry Dashboard</h1>
            <p className="topbar__subtitle">
              Ground Station Orbital Monitoring &amp; Packet Ingestion
            </p>
          </div>
        </div>

        <div className="topbar__controls">
          <div className="mode-switch" role="group" aria-label="Telemetry data source">
            <button
              type="button"
              className={`mode-switch__btn ${
                apiMode === 'mock' ? 'mode-switch__btn--active' : ''
              }`}
              aria-pressed={apiMode === 'mock'}
              onClick={() => setApiMode('mock')}
            >
              Mock API
            </button>
            <button
              type="button"
              className={`mode-switch__btn ${
                apiMode === 'live' ? 'mode-switch__btn--active' : ''
              }`}
              aria-pressed={apiMode === 'live'}
              onClick={() => setApiMode('live')}
              title={`Connect to REST API at ${getApiBaseUrl()}`}
            >
              Live API
            </button>
          </div>

          {apiMode === 'mock' && resetDemoData && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => void resetDemoData()}
            >
              Reset Demo Data
            </button>
          )}
        </div>
      </header>

      <main className="dashboard-main">
        <section className="kpi-grid" aria-label="Fleet health summary">
          <div className="kpi-card">
            <span className="kpi-card__label">Total Packets</span>
            <strong className="kpi-card__value">{stats.total}</strong>
          </div>
          <div className="kpi-card kpi-card--healthy">
            <span className="kpi-card__label">Healthy</span>
            <strong className="kpi-card__value">{stats.healthy}</strong>
          </div>
          <div className="kpi-card kpi-card--warning">
            <span className="kpi-card__label">Warning</span>
            <strong className="kpi-card__value">{stats.warning}</strong>
          </div>
          <div className="kpi-card kpi-card--critical">
            <span className="kpi-card__label">Critical</span>
            <strong className="kpi-card__value">{stats.critical}</strong>
          </div>
        </section>

        {error && (
          <ErrorBanner
            message={error}
            apiMode={apiMode}
            onRetry={() => void refresh()}
            onSwitchToMock={() => setApiMode('mock')}
            onDismiss={dismissError}
          />
        )}

        <div className="workspace-grid">
          <section className="panel panel--table">
            <FilterBar
              filters={filters}
              availableStatuses={availableStatuses}
              totalCount={entries.length}
              visibleCount={visibleEntries.length}
              loading={loading}
              onFiltersChange={setFilters}
              onClear={clearFilters}
              onRefresh={() => void refresh()}
              onExportCsv={() => downloadTelemetryCsv(visibleEntries)}
              onExportJson={() => downloadTelemetryJson(visibleEntries)}
            />

            <TelemetryTable
              entries={visibleEntries}
              loading={loading}
              deletingId={deletingId}
              sortConfig={sortConfig}
              onToggleSort={toggleSort}
              onDelete={(id) => void deleteEntry(id)}
            />
          </section>

          <aside className="panel panel--form">
            <TelemetryForm submitting={submitting} onSubmit={addEntry} />
          </aside>
        </div>
      </main>
    </div>
  );
};

export default App;
