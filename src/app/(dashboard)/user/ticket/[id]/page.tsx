'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, TicketIcon, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { DashboardLayout } from '@/components/NavBar';
import { EmptyState } from '@/components/shared/EmptyState';
import { TicketChat } from '@/features/chat';
import { TicketDetailSidebar } from '@/features/tickets';
import { toast } from '@/hooks/use-toast';
import { ticketService } from '@/lib/services/ticketService';
import { useMockStore } from '@/store/mockStore';
import { PRIORITY_META, STATUS_META } from '@/config/tickets';
import type { Ticket } from '@/lib/types';

type LoadState = 'loading' | 'ready' | 'not_found';

export default function TicketDetailPage() {
  const router = useRouter();
  const params = useParams();
  const ticketId = params.id as string;

  const currentUser = useMockStore((s) => s.currentUser);

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [state, setState] = useState<LoadState>('loading');
  const [isClosing, setIsClosing] = useState(false);

  // Auth guard
  useEffect(() => {
    if (!currentUser) router.push('/login');
  }, [currentUser, router]);

  // Load ticket
  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    ticketService
      .getTicketById(ticketId)
      .then((data) => {
        if (!active) return;
        if (!data) {
          setState('not_found');
        } else {
          setTicket(data);
          setState('ready');
        }
      })
      .catch(() => active && setState('not_found'));
    return () => {
      active = false;
    };
  }, [ticketId, currentUser]);

  // Realtime ticket sync
  useEffect(() => {
    const unsubscribe = ticketService.subscribeToTickets((updated) => {
      if (updated.id === ticketId) setTicket(updated);
    });
    return unsubscribe;
  }, [ticketId]);

  const handleClose = async () => {
    if (!ticket) return;
    setIsClosing(true);
    try {
      const updated = await ticketService.updateTicket(ticket.id, { status: 'closed' });
      setTicket(updated);
      toast({ title: 'Ticket closed' });
    } catch {
      toast({ title: 'Failed to close ticket', variant: 'destructive' });
    } finally {
      setIsClosing(false);
    }
  };

  if (!currentUser) return null;

  const backButton = (
    <Button asChild variant="ghost" size="sm" className="-ml-2">
      <Link href="/user">
        <ArrowLeft className="h-4 w-4" />
        Back to my tickets
      </Link>
    </Button>
  );

  if (state === 'loading') {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          {backButton}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Skeleton className="h-[600px] w-full rounded-lg lg:col-span-2" />
            <Skeleton className="h-72 w-full rounded-lg" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (state === 'not_found' || !ticket) {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          {backButton}
          <EmptyState
            icon={TicketIcon}
            title="Ticket not found"
            description="This ticket may have been deleted, or you don't have permission to view it."
            action={
              <Button asChild>
                <Link href="/user">
                  <ArrowLeft className="h-4 w-4" />
                  Back to dashboard
                </Link>
              </Button>
            }
          />
        </div>
      </DashboardLayout>
    );
  }

  const status = STATUS_META[ticket.status];
  const StatusIcon = status.icon;

  return (
    <DashboardLayout>
      <div className="space-y-4">
        {backButton}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Chat */}
          <div className="lg:col-span-2">
            <Card className="flex h-[600px] flex-col overflow-hidden">
              <CardHeader className="border-b border-border px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={status.badge}>
                    <StatusIcon className="h-3 w-3" />
                    {status.label}
                  </Badge>
                  <Badge variant={PRIORITY_META[ticket.priority].badge}>
                    {PRIORITY_META[ticket.priority].label}
                  </Badge>
                  {ticket.is_paid_boost && (
                    <Badge variant="warning">
                      <Zap className="h-2.5 w-2.5" /> Boosted
                    </Badge>
                  )}
                </div>
                <h1 className="mt-2 text-base font-semibold leading-snug">{ticket.title}</h1>
              </CardHeader>
              <div className="min-h-0 flex-1">
                <TicketChat ticketId={ticket.id} ticketStatus={ticket.status} />
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <TicketDetailSidebar
            ticket={ticket}
            isPremiumUser={currentUser.is_premium}
            onClose={handleClose}
            isClosing={isClosing}
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
