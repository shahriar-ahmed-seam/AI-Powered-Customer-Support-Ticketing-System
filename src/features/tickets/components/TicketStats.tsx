import { AlertCircle, CheckCircle2, Clock, TicketIcon, type LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { TicketStatsSummary } from '../types';

interface StatItem {
  key: keyof TicketStatsSummary;
  label: string;
  icon: LucideIcon;
  iconClass: string;
}

const STAT_ITEMS: StatItem[] = [
  { key: 'total', label: 'Total', icon: TicketIcon, iconClass: 'text-foreground/70' },
  { key: 'open', label: 'Open', icon: AlertCircle, iconClass: 'text-info' },
  { key: 'in_progress', label: 'In Progress', icon: Clock, iconClass: 'text-warning' },
  { key: 'resolved', label: 'Resolved', icon: CheckCircle2, iconClass: 'text-success' },
];

interface TicketStatsProps {
  stats: TicketStatsSummary;
}

export function TicketStats({ stats }: TicketStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {STAT_ITEMS.map((item) => (
        <Card key={item.key} className="p-4" interactive>
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className="nums text-2xl font-bold tracking-tight">{stats[item.key]}</p>
            </div>
            <item.icon className={`h-7 w-7 shrink-0 opacity-80 ${item.iconClass}`} aria-hidden="true" />
          </div>
        </Card>
      ))}
    </div>
  );
}
