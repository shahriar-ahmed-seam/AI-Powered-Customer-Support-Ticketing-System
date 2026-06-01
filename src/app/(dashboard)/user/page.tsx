'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Crown, Plus, TicketIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DashboardLayout } from '@/components/NavBar';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { useMockStore } from '@/store/mockStore';
import {
  CreateTicketDialog,
  TicketCard,
  TicketFilters,
  TicketListSkeleton,
  TicketStats,
  filterTickets,
  useUserTickets,
  type StatusFilter,
} from '@/features/tickets';
import type { Ticket } from '@/lib/types';

export default function UserDashboardPage() {
  const router = useRouter();
  const currentUser = useMockStore((s) => s.currentUser);

  const [showCreate, setShowCreate] = useState(false);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');

  const { tickets, isLoading, stats, prependTicket } = useUserTickets(currentUser?.id);

  // Auth guard
  useEffect(() => {
    if (!currentUser) router.push('/login');
  }, [currentUser, router]);

  const visibleTickets = useMemo(
    () => filterTickets(tickets, query, status),
    [tickets, query, status]
  );

  const hasFilters = query.trim().length > 0 || status !== 'all';

  if (!currentUser) return null;

  const handleCreated = (ticket: Ticket) => {
    prependTicket(ticket);
    setShowCreate(false);
    router.push(`/user/ticket/${ticket.id}`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          title="My support tickets"
          description={`Welcome back, ${currentUser.full_name || currentUser.email}`}
          actions={
            <>
              {!currentUser.is_premium && (
                <Button asChild variant="outline" size="sm">
                  <Link href="/pricing">
                    <Crown className="h-4 w-4 text-warning" />
                    Upgrade
                  </Link>
                </Button>
              )}
              <Button onClick={() => setShowCreate(true)}>
                <Plus className="h-4 w-4" />
                New ticket
              </Button>
            </>
          }
        />

        <TicketStats stats={stats} />

        {currentUser.is_premium && (
          <Card className="border-warning/30 bg-warning/5">
            <CardContent className="flex items-center gap-3 px-4 py-3">
              <Crown className="h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium">Premium member</p>
                <p className="text-xs text-muted-foreground">
                  Priority support with a 1-hour SLA. Agents are notified of your tickets first.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <TicketFilters
          query={query}
          onQueryChange={setQuery}
          status={status}
          onStatusChange={setStatus}
        />

        {isLoading ? (
          <TicketListSkeleton />
        ) : visibleTickets.length === 0 ? (
          <EmptyState
            icon={TicketIcon}
            title={hasFilters ? 'No matching tickets' : 'No tickets yet'}
            description={
              hasFilters
                ? 'Try adjusting your search or status filter.'
                : 'Create your first support ticket to get AI-powered assistance.'
            }
            action={
              !hasFilters && (
                <Button onClick={() => setShowCreate(true)}>
                  <Plus className="h-4 w-4" />
                  Create your first ticket
                </Button>
              )
            }
          />
        ) : (
          <div className="space-y-3">
            {visibleTickets.map((ticket, i) => (
              <div
                key={ticket.id}
                className="animate-fade-in-up"
                style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
              >
                <TicketCard ticket={ticket} />
              </div>
            ))}
            <p className="nums pt-2 text-center text-xs text-muted-foreground">
              Showing {visibleTickets.length} of {tickets.length} tickets
            </p>
          </div>
        )}
      </div>

      <CreateTicketDialog
        open={showCreate}
        onOpenChange={setShowCreate}
        userId={currentUser.id}
        onCreated={handleCreated}
      />
    </DashboardLayout>
  );
}
