import React from 'react';

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const normalized = status.trim().toLowerCase();

  let variantClass = 'status-badge--neutral';
  if (normalized === 'healthy') {
    variantClass = 'status-badge--healthy';
  } else if (normalized === 'warning') {
    variantClass = 'status-badge--warning';
  } else if (normalized === 'critical') {
    variantClass = 'status-badge--critical';
  }

  return (
    <span className={`status-badge ${variantClass}`}>
      <span className="status-badge__dot" aria-hidden="true" />
      {status}
    </span>
  );
};
