import React from 'react';
import { TimelineEvent } from '@/types/grievance';
import { format } from 'date-fns';
import { 
  CheckCircle, 
  Clock, 
  User, 
  RefreshCw, 
  MessageSquare, 
  AlertCircle,
  FileText
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface TimelineProps {
  events: TimelineEvent[];
}

const eventConfig: Record<TimelineEvent['type'], { icon: React.FC<{ className?: string }>; color: string }> = {
  created: { icon: Clock, color: 'text-info' },
  assigned: { icon: User, color: 'text-primary' },
  status_change: { icon: CheckCircle, color: 'text-success' },
  note: { icon: MessageSquare, color: 'text-muted-foreground' },
  reopened: { icon: RefreshCw, color: 'text-destructive' },
  info_requested: { icon: AlertCircle, color: 'text-warning' },
  info_added: { icon: FileText, color: 'text-info' }
};

const Timeline: React.FC<TimelineProps> = ({ events }) => {
  const sortedEvents = [...events].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <div className="flow-root">
      <ul role="list" className="-mb-8">
        {sortedEvents.map((event, idx) => {
          const config = eventConfig[event.type];
          const Icon = config.icon;
          const isLast = idx === sortedEvents.length - 1;

          return (
            <li key={event.id}>
              <div className="relative pb-8">
                {!isLast && (
                  <span
                    className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-border"
                    aria-hidden="true"
                  />
                )}
                <div className="relative flex space-x-3">
                  <div>
                    <span className={cn(
                      "h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-background bg-muted",
                      config.color
                    )}>
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                    <div>
                      <p className="text-sm text-foreground">
                        {event.description}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        by {event.by}
                      </p>
                    </div>
                    <div className="whitespace-nowrap text-right text-xs text-muted-foreground">
                      <time dateTime={new Date(event.timestamp).toISOString()}>
                        {format(new Date(event.timestamp), 'MMM d, yyyy')}
                      </time>
                      <br />
                      <time dateTime={new Date(event.timestamp).toISOString()}>
                        {format(new Date(event.timestamp), 'h:mm a')}
                      </time>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default Timeline;
