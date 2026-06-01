'use client';

import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { BOARD_COLUMNS } from '../config';
import { BoardColumn } from './BoardColumn';
import { BoardTicketCard } from './BoardTicketCard';
import type { Ticket, TicketStatus } from '@/lib/types';

interface KanbanBoardProps {
  byStatus: Record<TicketStatus, Ticket[]>;
  onMove: (ticketId: string, status: TicketStatus) => void;
}

export function KanbanBoard({ byStatus, onMove }: KanbanBoardProps) {
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } })
  );

  const findTicket = (id: string): Ticket | null => {
    for (const status of Object.keys(byStatus) as TicketStatus[]) {
      const found = byStatus[status].find((t) => t.id === id);
      if (found) return found;
    }
    return null;
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveTicket(findTicket(event.active.id as string));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTicket(null);
    if (!over) return;
    onMove(active.id as string, over.id as TicketStatus);
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragCancel={() => setActiveTicket(null)}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 gap-4 sm:flex sm:overflow-x-auto sm:pb-4">
        {BOARD_COLUMNS.map((column) => (
          <BoardColumn
            key={column.id}
            column={column}
            tickets={byStatus[column.id]}
            onMove={onMove}
          />
        ))}
      </div>

      <DragOverlay dropAnimation={{ duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}>
        {activeTicket ? <BoardTicketCard ticket={activeTicket} overlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
