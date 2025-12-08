import React from 'react';
import { ComplaintStatus } from '@/types/grievance';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: ComplaintStatus;
  className?: string;
}

const statusConfig: Record<ComplaintStatus, { label: string; className: string }> = {
  open: { label: 'Open', className: 'status-open' },
  in_progress: { label: 'In Progress', className: 'status-progress' },
  closed: { label: 'Closed', className: 'status-closed' },
  reopened: { label: 'Reopened', className: 'status-reopened' }
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const config = statusConfig[status];
  
  return (
    <span className={cn('status-badge', config.className, className)}>
      {config.label}
    </span>
  );
};

export default StatusBadge;
