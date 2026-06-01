'use client';

import { useDroppable } from '@dnd-kit/core';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { STATUS_META } from '@/config/tickets';
import { BoardTicketCard } from './BoardTicketCard';
import type { BoardColumnConfig } from '../config';
import type { Ticket, TicketStatus } from '@/lib/types';

interface BoardColumnProps {
  column: BoardColumnConfig;
  tickets: Ticket[];
  onMove: (ticketId: string, status: TicketStatus) => void;
}

export function BoardColumn({ column, tickets, onMove }: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const Icon = STATUS_META[column.id].icon;

  return (
    <section
      className="flex w-full min-w-0 flex-col sm:min-w-[280px] sm:max-w-xs sm:flex-1"
      aria-label={`${column.label} column`}
    >
      {/* Header */}
      <div className={cn('mb-2 flex items-center justify-between rounded-lg border px-3 py-2', column.headerClass)}>
        <div className="flex items-center gap-2">
          <Icon className={cn('h-4 w-4', column.iconClass)} />
          <span className="text-sm font-semibold">{column.label}</span>
        </div>
        <Badge variant="secondary" className="nums">
          {tickets.length}
        </Badge>
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className={cn(
          'flex-1 space-y-2 rounded-lg border border-dashed p-2 transition-colors duration-150',
          'min-h-[80px] sm:min-h-[240px]',
          isOver ? 'border-primary/50 bg-primary/5' : 'border-border/70 bg-muted/20'
        )}
      >
        {tickets.length === 0 ? (
          <div
            className={cn(
              'flex h-20 items-center justify-center rounded-md text-xs transition-colors',
              isOver ? 'text-primary' : 'text-muted-foreground'
            )}
          >
            {isOver ? 'Drop here' : 'No tickets'}
          </div>
        ) : (
          tickets.map((ticket) => (
            <BoardTicketCard key={ticket.id} ticket={ticket} onMove={onMove} />
          ))
        )}
      </div>
    </section>
  );
}
