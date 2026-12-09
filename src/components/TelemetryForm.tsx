import React, { useState } from 'react';
import {
  CreateTelemetryInput,
  TelemetryFormErrors,
  TelemetryFormValues,
} from '../types/telemetry';
import { validateTelemetryForm } from '../utils/validation';

interface TelemetryFormProps {
  submitting: boolean;
  onSubmit: (payload: CreateTelemetryInput) => Promise<boolean>;
}

function currentUtcIsoString(): string {
  return new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
}

const createInitialValues = (): TelemetryFormValues => ({
  satelliteId: '',
  timestamp: currentUtcIsoString(),
  altitude: '',
  velocity: '',
  status: 'healthy',
});

export const TelemetryForm: React.FC<TelemetryFormProps> = ({ submitting, onSubmit }) => {
  const [values, setValues] = useState<TelemetryFormValues>(createInitialValues);
  const [errors, setErrors] = useState<TelemetryFormErrors>({});

  const handleFieldChange = (field: keyof TelemetryFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSetNow = () => {
    handleFieldChange('timestamp', currentUtcIsoString());
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateTelemetryForm(values);

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    const succeeded = await onSubmit(validation.payload);
    if (succeeded) {
      setValues({
        satelliteId: '',
        timestamp: currentUtcIsoString(),
        altitude: '',
        velocity: '',
        status: 'healthy',
      });
    }
  };

  return (
    <form className="telemetry-form" onSubmit={handleSubmit} noValidate>
      <div className="panel__header">
        <h2 className="panel__title">Ingest Telemetry Packet</h2>
        <p className="panel__subtitle">
          Validate and transmit a new satellite observation.
        </p>
      </div>

      <div className="form-group">
        <label htmlFor="input-satellite-id" className="form-label">
          Satellite ID
        </label>
        <input
          id="input-satellite-id"
          type="text"
          className={`form-input ${errors.satelliteId ? 'form-input--error' : ''}`}
          placeholder="e.g., SAT-001"
          value={values.satelliteId}
          aria-invalid={Boolean(errors.satelliteId)}
          onChange={(e) => handleFieldChange('satelliteId', e.target.value)}
        />
        {errors.satelliteId && (
          <span className="form-error" role="alert">
            {errors.satelliteId}
          </span>
        )}
      </div>

      <div className="form-group">
        <div className="form-label-row">
          <label htmlFor="input-timestamp" className="form-label">
            Timestamp (ISO 8601)
          </label>
          <button
            type="button"
            className="btn-link"
            onClick={handleSetNow}
          >
            Set Now (UTC)
          </button>
        </div>
        <input
          id="input-timestamp"
          type="text"
          className={`form-input ${errors.timestamp ? 'form-input--error' : ''}`}
          placeholder="2026-01-15T10:30:00Z"
          value={values.timestamp}
          aria-invalid={Boolean(errors.timestamp)}
          onChange={(e) => handleFieldChange('timestamp', e.target.value)}
        />
        {errors.timestamp && (
          <span className="form-error" role="alert">
            {errors.timestamp}
          </span>
        )}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="input-altitude" className="form-label">
            Altitude (km)
          </label>
          <input
            id="input-altitude"
            type="number"
            step="any"
            className={`form-input ${errors.altitude ? 'form-input--error' : ''}`}
            placeholder="540.5"
            value={values.altitude}
            aria-invalid={Boolean(errors.altitude)}
            onChange={(e) => handleFieldChange('altitude', e.target.value)}
          />
          {errors.altitude && (
            <span className="form-error" role="alert">
              {errors.altitude}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="input-velocity" className="form-label">
            Velocity (km/s)
          </label>
          <input
            id="input-velocity"
            type="number"
            step="any"
            className={`form-input ${errors.velocity ? 'form-input--error' : ''}`}
            placeholder="7.66"
            value={values.velocity}
            aria-invalid={Boolean(errors.velocity)}
            onChange={(e) => handleFieldChange('velocity', e.target.value)}
          />
          {errors.velocity && (
            <span className="form-error" role="alert">
              {errors.velocity}
            </span>
          )}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="input-status" className="form-label">
          Health Status
        </label>
        <select
          id="input-status"
          className={`form-select ${errors.status ? 'form-input--error' : ''}`}
          value={values.status}
          aria-invalid={Boolean(errors.status)}
          onChange={(e) => handleFieldChange('status', e.target.value)}
        >
          <option value="healthy">Healthy</option>
          <option value="warning">Warning</option>
          <option value="critical">Critical</option>
        </select>
        {errors.status && (
          <span className="form-error" role="alert">
            {errors.status}
          </span>
        )}
      </div>

      <button
        type="submit"
        className="btn btn--primary btn--full"
        disabled={submitting}
      >
        {submitting ? 'Transmitting...' : 'Add Telemetry Entry'}
      </button>
    </form>
  );
};
