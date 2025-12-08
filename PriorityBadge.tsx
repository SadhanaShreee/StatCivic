import React from 'react';
import { Priority } from '@/types/grievance';
import { cn } from '@/lib/utils';
import { AlertTriangle, AlertCircle, Info } from 'lucide-react';

interface PriorityBadgeProps {
  priority: Priority;
  showIcon?: boolean;
  className?: string;
}

const priorityConfig: Record<Priority, { label: string; className: string; Icon: React.FC<{ className?: string }> }> = {
  high: { label: 'High', className: 'priority-high', Icon: AlertTriangle },
  medium: { label: 'Medium', className: 'priority-medium', Icon: AlertCircle },
  low: { label: 'Low', className: 'priority-low', Icon: Info }
};

const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, showIcon = true, className }) => {
  const config = priorityConfig[priority];
  const Icon = config.Icon;
  
  return (
    <span className={cn('status-badge inline-flex items-center gap-1', config.className, className)}>
      {showIcon && <Icon className="h-3 w-3" />}
      {config.label}
    </span>
  );
};

export default PriorityBadge;
