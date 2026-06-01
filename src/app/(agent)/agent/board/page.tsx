'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Info, KanbanSquare, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardLayout } from '@/components/NavBar';
import { PageHeader } from '@/components/shared/PageHeader';
import { useMockStore } from '@/store/mockStore';
import { BoardSkeleton, BoardStats, KanbanBoard, useAgentBoard } from '@/features/board';

export default function AgentBoardPage() {
  const router = useRouter();
  const currentUser = useMockStore((s) => s.currentUser);

  const isAgent = currentUser ? currentUser.role !== 'user' : false;
  const { isLoading, isRefreshing, lastRefreshed, stats, byStatus, refresh, moveTicket } =
    useAgentBoard(isAgent);

  // Guard: agents and admins only
  useEffect(() => {
    if (!currentUser) {
      router.push('/login');
    } else if (currentUser.role === 'user') {
      router.push('/user');
    }
  }, [currentUser, router]);

  if (!currentUser || currentUser.role === 'user') return null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          title="Agent board"
          description="Drag tickets between columns to update status. Changes sync in real-time."
          actions={
            <Button variant="outline" size="sm" onClick={refresh} disabled={isRefreshing}>
              <RefreshCw className={isRefreshing ? 'animate-spin' : undefined} />
              Refresh
            </Button>
          }
        />

        <div className="flex items-center gap-2">
          <KanbanSquare className="h-5 w-5 text-primary" />
          <Badge variant="secondary" className="capitalize">
            {currentUser.role}
          </Badge>
          {lastRefreshed && (
            <span className="nums text-xs text-muted-foreground">
              Updated {lastRefreshed.toLocaleTimeString()}
            </span>
          )}
        </div>

        <BoardStats stats={stats} />

        {isLoading ? (
          <BoardSkeleton />
        ) : (
          <KanbanBoard byStatus={byStatus} onMove={moveTicket} />
        )}

        <Card className="border-dashed bg-muted/20">
          <CardContent className="flex gap-3 px-5 py-4">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>
                <span className="font-medium text-foreground sm:hidden">On mobile,</span> use the{' '}
                <span className="font-medium text-foreground">Move</span> action on a card to change
                its status. <span className="hidden sm:inline">On desktop, drag the handle between columns.</span>
              </li>
              <li>
                <span className="font-medium text-warning">Boosted</span> tickets paid for priority —
                handle them first.
              </li>
              <li>
                <span className="font-medium text-destructive">Urgent</span> tickets are critical P0
                issues — respond immediately.
              </li>
              <li>Status changes broadcast in real-time to the submitting user.</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
