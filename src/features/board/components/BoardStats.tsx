import { AlertTriangle, TicketIcon, Users, Zap, type LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { BoardStatsSummary } from '../hooks/useAgentBoard';

interface StatItem {
  key: keyof BoardStatsSummary;
  label: string;
  icon: LucideIcon;
  iconClass: string;
}

const STAT_ITEMS: StatItem[] = [
  { key: 'total', label: 'Total tickets', icon: TicketIcon, iconClass: 'text-foreground/70' },
  { key: 'urgent', label: 'Urgent', icon: AlertTriangle, iconClass: 'text-destructive' },
  { key: 'boosted', label: 'Boosted', icon: Zap, iconClass: 'text-warning' },
  { key: 'unassigned', label: 'Unassigned', icon: Users, iconClass: 'text-info' },
];

interface BoardStatsProps {
  stats: BoardStatsSummary;
}

export function BoardStats({ stats }: BoardStatsProps) {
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
