import React from 'react';
import { ApiMode } from '../types/telemetry';

interface ErrorBannerProps {
  message: string;
  apiMode: ApiMode;
  onRetry: () => void;
  onSwitchToMock?: () => void;
  onDismiss: () => void;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({
  message,
  apiMode,
  onRetry,
  onSwitchToMock,
  onDismiss,
}) => {
  return (
    <div className="error-banner" role="alert">
      <div className="error-banner__content">
        <strong className="error-banner__title">Telemetry Link Error</strong>
        <p className="error-banner__message">{message}</p>
      </div>
      <div className="error-banner__actions">
        <button type="button" className="btn btn--secondary btn--sm" onClick={onRetry}>
          Retry
        </button>
        {apiMode === 'live' && onSwitchToMock && (
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={onSwitchToMock}
          >
            Switch to Mock API
          </button>
        )}
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={onDismiss}
          aria-label="Dismiss error"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
};
