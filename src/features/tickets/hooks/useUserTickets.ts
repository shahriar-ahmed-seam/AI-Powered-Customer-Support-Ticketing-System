'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ticketService } from '@/lib/services/ticketService';
import { PRIORITY_META } from '@/config/tickets';
import type { Ticket } from '@/lib/types';
import type { StatusFilter, TicketStatsSummary } from '../types';

interface UseUserTicketsResult {
  tickets: Ticket[];
  isLoading: boolean;
  error: string | null;
  stats: TicketStatsSummary;
  /** Insert a freshly-created ticket at the top (optimistic). */
  prependTicket: (ticket: Ticket) => void;
}

/**
 * Owns the data lifecycle for a customer's ticket list:
 * initial fetch, realtime sync (normalized by id), and derived stats.
 * Keeps the page component purely presentational.
 */
export function useUserTickets(userId: string | undefined): UseUserTicketsResult {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initial load
  useEffect(() => {
    if (!userId) return;
    let active = true;

    setIsLoading(true);
    ticketService
      .getUserTickets(userId)
      .then((data) => {
        if (active) setTickets(data);
      })
      .catch(() => {
        if (active) setError('Failed to load tickets');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  // Realtime — normalized upsert by id so one change touches one row.
  useEffect(() => {
    if (!userId) return;
    const unsubscribe = ticketService.subscribeToTickets((updated) => {
      setTickets((prev) => {
        const exists = prev.some((t) => t.id === updated.id);
        if (exists) {
          return prev.map((t) => (t.id === updated.id ? updated : t));
        }
        return updated.user_id === userId ? [updated, ...prev] : prev;
      });
    });
    return unsubscribe;
  }, [userId]);

  const prependTicket = useCallback((ticket: Ticket) => {
    setTickets((prev) =>
      prev.some((t) => t.id === ticket.id) ? prev : [ticket, ...prev]
    );
  }, []);

  const stats = useMemo<TicketStatsSummary>(
    () => ({
      total: tickets.length,
      open: tickets.filter((t) => t.status === 'open').length,
      in_progress: tickets.filter((t) => t.status === 'in_progress').length,
      resolved: tickets.filter((t) => t.status === 'resolved' || t.status === 'closed').length,
    }),
    [tickets]
  );

  return { tickets, isLoading, error, stats, prependTicket };
}

/** Pure client-side filter + priority-aware sort for the rendered list. */
export function filterTickets(
  tickets: Ticket[],
  query: string,
  status: StatusFilter
): Ticket[] {
  const q = query.trim().toLowerCase();
  return tickets
    .filter((t) => {
      const matchesQuery =
        !q || t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
      const matchesStatus = status === 'all' || t.status === status;
      return matchesQuery && matchesStatus;
    })
    .sort((a, b) => {
      // Boosted first, then by priority weight, then most recently updated.
      if (a.is_paid_boost !== b.is_paid_boost) return a.is_paid_boost ? -1 : 1;
      const weight = PRIORITY_META[b.priority].weight - PRIORITY_META[a.priority].weight;
      if (weight !== 0) return weight;
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
}
