'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ticketService } from '@/lib/services/ticketService';
import { toast } from '@/hooks/use-toast';
import { STATUS_META } from '@/config/tickets';
import type { Ticket, TicketStatus } from '@/lib/types';

export interface BoardStatsSummary {
  total: number;
  urgent: number;
  boosted: number;
  unassigned: number;
}

interface UseAgentBoardResult {
  tickets: Ticket[];
  isLoading: boolean;
  isRefreshing: boolean;
  lastRefreshed: Date | null;
  stats: BoardStatsSummary;
  /** Tickets grouped by status column. */
  byStatus: Record<TicketStatus, Ticket[]>;
  refresh: () => Promise<void>;
  /** Optimistically move a ticket to a new status with rollback on failure. */
  moveTicket: (ticketId: string, newStatus: TicketStatus) => Promise<void>;
}

/**
 * Owns the agent board's data lifecycle: load-all, manual refresh,
 * realtime sync, optimistic moves with rollback, and derived grouping/stats.
 */
export function useAgentBoard(enabled: boolean): UseAgentBoardResult {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  const load = useCallback(async (mode: 'initial' | 'refresh') => {
    if (mode === 'refresh') setIsRefreshing(true);
    else setIsLoading(true);
    try {
      const data = await ticketService.getAllTickets();
      setTickets(data);
      setLastRefreshed(new Date());
    } catch {
      toast({ title: 'Failed to load tickets', variant: 'destructive' });
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    void load('initial');
  }, [enabled, load]);

  // Realtime — normalized upsert by id.
  useEffect(() => {
    if (!enabled) return;
    const unsubscribe = ticketService.subscribeToTickets((updated) => {
      setTickets((prev) => {
        const exists = prev.some((t) => t.id === updated.id);
        return exists
          ? prev.map((t) => (t.id === updated.id ? updated : t))
          : [updated, ...prev];
      });
    });
    return unsubscribe;
  }, [enabled]);

  const refresh = useCallback(() => load('refresh'), [load]);

  const moveTicket = useCallback(
    async (ticketId: string, newStatus: TicketStatus) => {
      const current = tickets.find((t) => t.id === ticketId);
      if (!current || current.status === newStatus) return;

      const previousStatus = current.status;
      // Optimistic update
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, status: newStatus } : t))
      );

      try {
        await ticketService.moveTicket(ticketId, newStatus);
        toast({
          title: 'Ticket moved',
          description: `Moved to “${STATUS_META[newStatus].label}”.`,
        });
      } catch {
        // Rollback
        setTickets((prev) =>
          prev.map((t) => (t.id === ticketId ? { ...t, status: previousStatus } : t))
        );
        toast({ title: 'Failed to move ticket', variant: 'destructive' });
      }
    },
    [tickets]
  );

  const byStatus = useMemo<Record<TicketStatus, Ticket[]>>(() => {
    const groups: Record<TicketStatus, Ticket[]> = {
      open: [],
      in_progress: [],
      resolved: [],
      closed: [],
    };
    for (const ticket of tickets) groups[ticket.status].push(ticket);
    return groups;
  }, [tickets]);

  const stats = useMemo<BoardStatsSummary>(
    () => ({
      total: tickets.length,
      urgent: tickets.filter((t) => t.priority === 'urgent').length,
      boosted: tickets.filter((t) => t.is_paid_boost).length,
      unassigned: tickets.filter((t) => !t.assigned_agent_id && t.status === 'open').length,
    }),
    [tickets]
  );

  return {
    tickets,
    isLoading,
    isRefreshing,
    lastRefreshed,
    stats,
    byStatus,
    refresh,
    moveTicket,
  };
}
