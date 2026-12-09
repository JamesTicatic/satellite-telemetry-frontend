import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../src/App';
import { MockTelemetryClient, TelemetryApiClient } from '../src/services/telemetryApi';
import { TelemetryEntry } from '../src/types/telemetry';

const SAMPLE_ENTRIES: TelemetryEntry[] = [
  {
    id: 'test-1',
    satelliteId: 'ALPHA-01',
    timestamp: '2026-01-15T10:00:00Z',
    altitude: 400,
    velocity: 7.7,
    status: 'healthy',
  },
  {
    id: 'test-2',
    satelliteId: 'BRAVO-02',
    timestamp: '2026-01-15T11:00:00Z',
    altitude: 900,
    velocity: 7.4,
    status: 'critical',
  },
  {
    id: 'test-3',
    satelliteId: 'ALPHA-03',
    timestamp: '2026-01-15T12:00:00Z',
    altitude: 650,
    velocity: 7.55,
    status: 'warning',
  },
];

describe('Satellite Telemetry Dashboard App', () => {
  it('shows a loading spinner while fetching and then renders the telemetry table', async () => {
    const client = new MockTelemetryClient({
      initialEntries: SAMPLE_ENTRIES,
      latencyMs: 40,
      useStorage: false,
    });

    render(<App client={client} />);

    expect(screen.getByRole('status')).toBeInTheDocument();

    expect(await screen.findByText('ALPHA-01')).toBeInTheDocument();
    expect(screen.getByText('BRAVO-02')).toBeInTheDocument();
    expect(screen.getByText('ALPHA-03')).toBeInTheDocument();
  });

  it('filters entries by Satellite ID and Health Status', async () => {
    const user = userEvent.setup();
    const client = new MockTelemetryClient({
      initialEntries: SAMPLE_ENTRIES,
      latencyMs: 0,
      useStorage: false,
    });

    render(<App client={client} />);
    await screen.findByText('ALPHA-01');

    await user.type(screen.getByLabelText(/Filter Satellite ID/i), 'ALPHA');
    expect(screen.getByText('ALPHA-01')).toBeInTheDocument();
    expect(screen.getByText('ALPHA-03')).toBeInTheDocument();
    expect(screen.queryByText('BRAVO-02')).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Filter Health Status/i), 'warning');
    expect(screen.queryByText('ALPHA-01')).not.toBeInTheDocument();
    expect(screen.getByText('ALPHA-03')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Clear Filters/i }));
    expect(screen.getByText('BRAVO-02')).toBeInTheDocument();
  });

  it('sorts rows by Altitude descending and ascending', async () => {
    const user = userEvent.setup();
    const client = new MockTelemetryClient({
      initialEntries: SAMPLE_ENTRIES,
      latencyMs: 0,
      useStorage: false,
    });

    render(<App client={client} />);
    await screen.findByText('ALPHA-01');

    const altitudeSortBtn = screen.getByRole('button', { name: /Altitude \(km\)/i });

    // First click sorts descending: 900 -> 650 -> 400
    await user.click(altitudeSortBtn);
    const table = screen.getByRole('table', { name: /Satellite telemetry records/i });
    let rows = within(table).getAllByRole('row').slice(1);
    expect(within(rows[0]).getByText('BRAVO-02')).toBeInTheDocument();
    expect(within(rows[2]).getByText('ALPHA-01')).toBeInTheDocument();

    // Second click sorts ascending: 400 -> 650 -> 900
    await user.click(altitudeSortBtn);
    rows = within(table).getAllByRole('row').slice(1);
    expect(within(rows[0]).getByText('ALPHA-01')).toBeInTheDocument();
    expect(within(rows[2]).getByText('BRAVO-02')).toBeInTheDocument();
  });

  it('adds and deletes telemetry entries through the UI', async () => {
    const user = userEvent.setup();
    const client = new MockTelemetryClient({
      initialEntries: SAMPLE_ENTRIES,
      latencyMs: 0,
      useStorage: false,
    });

    render(<App client={client} />);
    await screen.findByText('ALPHA-01');

    await user.type(screen.getByLabelText(/^Satellite ID$/i), 'DELTA-09');
    const tsInput = screen.getByLabelText(/Timestamp \(ISO 8601\)/i);
    await user.clear(tsInput);
    await user.type(tsInput, '2026-01-15T15:00:00Z');
    await user.type(screen.getByLabelText(/^Altitude \(km\)$/i), '512.4');
    await user.type(screen.getByLabelText(/^Velocity \(km\/s\)$/i), '7.61');
    await user.click(screen.getByRole('button', { name: /Add Telemetry Entry/i }));

    expect(await screen.findByText('DELTA-09')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /Delete telemetry for DELTA-09/i })
    );

    await waitFor(() => {
      expect(screen.queryByText('DELTA-09')).not.toBeInTheDocument();
    });
  });

  it('displays an error banner when the API fails and recovers on Retry', async () => {
    const user = userEvent.setup();
    let shouldFail = true;

    const failingClient: TelemetryApiClient = {
      mode: 'live',
      listTelemetry: jest.fn(async () => {
        if (shouldFail) {
          throw new Error('Unable to reach the telemetry backend at http://localhost:3000.');
        }
        return SAMPLE_ENTRIES;
      }),
      createTelemetry: jest.fn(),
      deleteTelemetry: jest.fn(),
    };

    render(<App client={failingClient} />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/Unable to reach the telemetry backend/i);

    shouldFail = false;
    await user.click(screen.getByRole('button', { name: /Retry/i }));

    expect(await screen.findByText('ALPHA-01')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('enables Export CSV and Export JSON buttons when rows exist and disables them when empty', async () => {
    const user = userEvent.setup();
    const client = new MockTelemetryClient({
      initialEntries: SAMPLE_ENTRIES,
      latencyMs: 0,
      useStorage: false,
    });

    render(<App client={client} />);
    await screen.findByText('ALPHA-01');

    const exportCsvBtn = screen.getByRole('button', { name: /Export CSV/i });
    const exportJsonBtn = screen.getByRole('button', { name: /Export JSON/i });

    expect(exportCsvBtn).toBeEnabled();
    expect(exportJsonBtn).toBeEnabled();

    await user.type(screen.getByLabelText(/Filter Satellite ID/i), 'NO-MATCH-SAT');

    expect(exportCsvBtn).toBeDisabled();
    expect(exportJsonBtn).toBeDisabled();
  });
});
