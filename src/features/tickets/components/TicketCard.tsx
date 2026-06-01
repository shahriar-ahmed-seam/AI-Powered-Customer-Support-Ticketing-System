import Link from 'next/link';
import { ChevronRight, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { PRIORITY_META, STATUS_META, timeAgo } from '@/config/tickets';
import type { Ticket } from '@/lib/types';

interface TicketCardProps {
  ticket: Ticket;
}

export function TicketCard({ ticket }: TicketCardProps) {
  const status = STATUS_META[ticket.status];
  const StatusIcon = status.icon;

  return (
    <Link
      href={`/user/ticket/${ticket.id}`}
      className="group block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <Card interactive className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex items-center gap-2">
              <StatusIcon
                className={`h-4 w-4 shrink-0 ${status.iconClass}`}
                aria-label={status.label}
              />
              <h3 className="truncate text-sm font-medium transition-colors group-hover:text-primary">
                {ticket.title}
              </h3>
            </div>

            <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {ticket.description}
            </p>

            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant={PRIORITY_META[ticket.priority].badge}>
                {PRIORITY_META[ticket.priority].label}
              </Badge>
              {ticket.is_paid_boost && (
                <Badge variant="warning">
                  <Zap className="h-3 w-3" /> Boosted
                </Badge>
              )}
              {ticket.tags?.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-2">
            <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform duration-200 ease-settle group-hover:translate-x-0.5 group-hover:text-primary" />
            <span className="nums whitespace-nowrap text-xs text-muted-foreground">
              {timeAgo(ticket.updated_at)}
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
