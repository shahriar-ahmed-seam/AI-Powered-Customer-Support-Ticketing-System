import {
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import type { TicketPriority, TicketStatus } from '@/lib/types';
import type { BadgeProps } from '@/components/ui/badge';

type BadgeVariant = NonNullable<BadgeProps['variant']>;

export interface StatusMeta {
  label: string;
  icon: LucideIcon;
  /** Tailwind text-color class for the status icon. */
  iconClass: string;
  /** Badge variant used when rendering the status as a pill. */
  badge: BadgeVariant;
}

export interface PriorityMeta {
  label: string;
  badge: BadgeVariant;
  /** Glyph used in selects/legends. */
  glyph: string;
  /** Sort weight — higher is more urgent. */
  weight: number;
}

export const STATUS_META: Record<TicketStatus, StatusMeta> = {
  open: { label: 'Open', icon: AlertCircle, iconClass: 'text-info', badge: 'info' },
  in_progress: { label: 'In Progress', icon: Clock, iconClass: 'text-warning', badge: 'warning' },
  resolved: { label: 'Resolved', icon: CheckCircle2, iconClass: 'text-success', badge: 'success' },
  closed: { label: 'Closed', icon: XCircle, iconClass: 'text-muted-foreground', badge: 'secondary' },
};

export const PRIORITY_META: Record<TicketPriority, PriorityMeta> = {
  low: { label: 'Low', badge: 'success', glyph: '🟢', weight: 0 },
  medium: { label: 'Medium', badge: 'info', glyph: '🔵', weight: 1 },
  high: { label: 'High', badge: 'warning', glyph: '🟡', weight: 2 },
  urgent: { label: 'Urgent', badge: 'urgent', glyph: '🔴', weight: 3 },
};

export const STATUS_ORDER: TicketStatus[] = ['open', 'in_progress', 'resolved', 'closed'];

/** Human-friendly relative time for ticket timestamps. */
export function timeAgo(dateStr: string): string {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
