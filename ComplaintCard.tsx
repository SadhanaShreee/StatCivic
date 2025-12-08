import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Complaint } from '@/types/grievance';
import { Card, CardContent } from '@/components/ui/card';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import { Clock, MapPin, Building2, RotateCcw } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface ComplaintCardProps {
  complaint: Complaint;
  showPriority?: boolean;
  basePath?: string;
}

const ComplaintCard: React.FC<ComplaintCardProps> = ({ 
  complaint, 
  showPriority = false,
  basePath = '/citizen'
}) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`${basePath}/complaint/${complaint.id}`);
  };

  return (
    <Card 
      className={`gov-card cursor-pointer animate-fade-in ${complaint.status === 'reopened' ? 'border-l-4 border-l-destructive' : ''}`}
      onClick={handleClick}
    >
      <CardContent className="p-4">
        <div className="flex flex-col gap-3">
          {/* Top row: ID and Status */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="font-mono text-sm font-semibold text-primary">
                {complaint.complaintNumber}
              </p>
              <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                {complaint.description}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <StatusBadge status={complaint.status} />
              {showPriority && <PriorityBadge priority={complaint.priority} />}
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Building2 className="h-3.5 w-3.5" />
              <span>{complaint.departmentName}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              <span>{formatDistanceToNow(new Date(complaint.createdAt), { addSuffix: true })}</span>
            </div>
            {complaint.reopenCount > 0 && (
              <div className="flex items-center gap-1 text-destructive">
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reopened {complaint.reopenCount}x</span>
              </div>
            )}
          </div>

          {/* SLA indicator */}
          {complaint.slaBreached && (
            <div className="flex items-center gap-1 text-xs text-destructive font-medium">
              <span className="w-2 h-2 bg-destructive rounded-full animate-pulse" />
              SLA Breached
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ComplaintCard;
