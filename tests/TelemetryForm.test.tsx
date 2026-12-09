import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TelemetryForm } from '../src/components/TelemetryForm';

describe('TelemetryForm', () => {
  it('blocks invalid submission and displays inline validation errors', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn().mockResolvedValue(true);

    render(<TelemetryForm submitting={false} onSubmit={onSubmit} />);

    const timestampInput = screen.getByLabelText(/Timestamp \(ISO 8601\)/i);
    await user.clear(timestampInput);
    await user.type(timestampInput, 'not-an-iso-date');

    const altitudeInput = screen.getByLabelText(/Altitude \(km\)/i);
    await user.type(altitudeInput, '-10');

    const velocityInput = screen.getByLabelText(/Velocity \(km\/s\)/i);
    await user.type(velocityInput, '0');

    await user.click(screen.getByRole('button', { name: /Add Telemetry Entry/i }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText(/Satellite ID is required/i)).toBeInTheDocument();
    expect(screen.getByText(/Must be a valid ISO 8601 datetime/i)).toBeInTheDocument();
    expect(screen.getByText(/Altitude must be a positive number/i)).toBeInTheDocument();
    expect(screen.getByText(/Velocity must be a positive number/i)).toBeInTheDocument();
  });

  it('submits parsed telemetry payload when all inputs are valid', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn().mockResolvedValue(true);

    render(<TelemetryForm submitting={false} onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/Satellite ID/i), 'SAT-777');
    const timestampInput = screen.getByLabelText(/Timestamp \(ISO 8601\)/i);
    await user.clear(timestampInput);
    await user.type(timestampInput, '2026-01-15T12:00:00Z');
    await user.type(screen.getByLabelText(/Altitude \(km\)/i), '615.25');
    await user.type(screen.getByLabelText(/Velocity \(km\/s\)/i), '7.54');
    await user.selectOptions(screen.getByLabelText(/Health Status/i), 'critical');

    await user.click(screen.getByRole('button', { name: /Add Telemetry Entry/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        satelliteId: 'SAT-777',
        timestamp: '2026-01-15T12:00:00Z',
        altitude: 615.25,
        velocity: 7.54,
        status: 'critical',
      });
    });
  });
});
