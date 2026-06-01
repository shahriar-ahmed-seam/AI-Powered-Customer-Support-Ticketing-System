import type { TicketStatus } from '@/lib/types';
import { STATUS_META } from '@/config/tickets';

export interface BoardColumnConfig {
  id: TicketStatus;
  label: string;
  /** Tailwind classes for the column header accent. */
  headerClass: string;
  /** Tailwind text color for the column icon. */
  iconClass: string;
}

/**
 * Column definitions for the agent Kanban board.
 * Presentation derives from the shared STATUS_META single-source-of-truth.
 */
export const BOARD_COLUMNS: BoardColumnConfig[] = [
  {
    id: 'open',
    label: STATUS_META.open.label,
    headerClass: 'border-info/25 bg-info/10',
    iconClass: STATUS_META.open.iconClass,
  },
  {
    id: 'in_progress',
    label: STATUS_META.in_progress.label,
    headerClass: 'border-warning/25 bg-warning/10',
    iconClass: STATUS_META.in_progress.iconClass,
  },
  {
    id: 'resolved',
    label: STATUS_META.resolved.label,
    headerClass: 'border-success/25 bg-success/10',
    iconClass: STATUS_META.resolved.iconClass,
  },
  {
    id: 'closed',
    label: STATUS_META.closed.label,
    headerClass: 'border-border bg-muted/40',
    iconClass: STATUS_META.closed.iconClass,
  },
];
