import type { TicketStatus } from '@/lib/types';

export type StatusFilter = TicketStatus | 'all';

export interface TicketStatsSummary {
  total: number;
  open: number;
  in_progress: number;
  resolved: number;
}
