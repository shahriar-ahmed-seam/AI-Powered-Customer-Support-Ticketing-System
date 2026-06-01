'use client';

import { useDraggable } from '@dnd-kit/core';
import { Calendar, GripVertical, MoveRight, User, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { PRIORITY_META, STATUS_META, timeAgo } from '@/config/tickets';
import { BOARD_COLUMNS } from '../config';
import type { Ticket, TicketStatus } from '@/lib/types';

interface BoardTicketCardProps {
  ticket: Ticket;
  /** When true, renders the static presentation used inside the DragOverlay. */
  overlay?: boolean;
  /** Enables the touch-friendly "move to" menu (hidden on desktop). */
  onMove?: (ticketId: string, status: TicketStatus) => void;
}

export function BoardTicketCard({ ticket, overlay = false, onMove }: BoardTicketCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: ticket.id,
    data: { ticket },
    disabled: overlay,
  });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={overlay ? undefined : setNodeRef}
      style={style}
      className={cn(
        'select-none',
        isDragging && !overlay && 'opacity-40',
        overlay && 'w-[260px] rotate-2'
      )}
    >
      <Card
        elevation={overlay ? 'high' : 'low'}
        interactive={!overlay}
        className={cn('group/card p-3', overlay && 'ring-1 ring-primary/40')}
      >
        <div className="flex items-start gap-2">
          {/* Drag handle (desktop affordance) */}
          <button
            type="button"
            aria-label="Drag ticket"
            className="mt-0.5 hidden cursor-grab touch-none text-muted-foreground/50 transition-colors hover:text-muted-foreground active:cursor-grabbing sm:block"
            {...listeners}
            {...attributes}
          >
            <GripVertical className="h-4 w-4" />
          </button>

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <p className="line-clamp-2 text-xs font-medium leading-snug">{ticket.title}</p>
              {ticket.is_paid_boost && (
                <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" aria-label="Boosted" />
              )}
            </div>

            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {ticket.description}
            </p>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <Badge variant={PRIORITY_META[ticket.priority].badge}>
                {PRIORITY_META[ticket.priority].label}
              </Badge>
              <span className="nums flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                {timeAgo(ticket.updated_at)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-border pt-2">
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <User className="h-3 w-3" />
                <span className="nums truncate font-mono">{ticket.user_id.slice(0, 8)}</span>
              </span>

              {/* Touch-friendly move menu — primary interaction on mobile */}
              {!overlay && onMove && (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:hidden"
                    aria-label="Move ticket to another status"
                  >
                    <MoveRight className="h-3.5 w-3.5" />
                    Move
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Move to</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {BOARD_COLUMNS.filter((c) => c.id !== ticket.status).map((col) => {
                      const Icon = STATUS_META[col.id].icon;
                      return (
                        <DropdownMenuItem key={col.id} onSelect={() => onMove(ticket.id, col.id)}>
                          <Icon className={col.iconClass} />
                          {col.label}
                        </DropdownMenuItem>
                      );
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
