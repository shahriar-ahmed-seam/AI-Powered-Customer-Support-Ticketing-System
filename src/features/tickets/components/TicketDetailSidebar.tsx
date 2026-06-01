'use client';

import Link from 'next/link';
import { Calendar, Crown, Hash, Tag, User, XCircle, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckoutButton } from '@/components/CheckoutButton';
import type { Ticket } from '@/lib/types';

interface TicketDetailSidebarProps {
  ticket: Ticket;
  isPremiumUser: boolean;
  onClose: () => void;
  isClosing?: boolean;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function TicketDetailSidebar({
  ticket,
  isPremiumUser,
  onClose,
  isClosing = false,
}: TicketDetailSidebarProps) {
  const isResolvedOrClosed = ticket.status === 'closed' || ticket.status === 'resolved';
  const canBoost = !ticket.is_paid_boost && !isResolvedOrClosed;

  return (
    <div className="space-y-4">
      {/* Details */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Ticket details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center gap-2">
            <Hash className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="text-muted-foreground">ID</span>
            <code className="nums ml-auto truncate rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
              {ticket.id.slice(0, 16)}
            </code>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="text-muted-foreground">Created</span>
            <span className="nums ml-auto text-right text-xs">{formatDate(ticket.created_at)}</span>
          </div>
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="text-muted-foreground">Agent</span>
            <span className="ml-auto text-xs">
              {ticket.assigned_agent_id ? 'Assigned' : 'Unassigned'}
            </span>
          </div>

          {ticket.tags && ticket.tags.length > 0 && (
            <div className="flex items-start gap-2 pt-1">
              <Tag className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="flex flex-wrap gap-1">
                {ticket.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Boost */}
      {canBoost && (
        <Card className="border-dashed border-warning/40">
          <CardContent className="space-y-3 pt-6">
            <div className="flex items-start gap-3">
              <Zap className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
              <div>
                <p className="text-sm font-medium">Boost this ticket</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Pay $5 to mark as urgent and jump the queue. Agents are notified immediately.
                </p>
              </div>
            </div>
            <CheckoutButton
              type="ticket_boost"
              ticketId={ticket.id}
              label="Boost for $5"
              className="w-full"
              variant="outline"
            />
          </CardContent>
        </Card>
      )}

      {/* Premium upsell */}
      {!isPremiumUser && (
        <Card className="border-dashed border-primary/30">
          <CardContent className="space-y-3 pt-6">
            <div className="flex items-start gap-3">
              <Crown className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
              <div>
                <p className="text-sm font-medium">Go Premium</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  $29/mo for a 1-hour SLA, priority queue, and dedicated support agents.
                </p>
              </div>
            </div>
            <Button asChild variant="outline" size="sm" className="w-full">
              <Link href="/pricing">
                <Crown className="h-3.5 w-3.5 text-warning" />
                View pricing
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Close */}
      {ticket.status !== 'closed' && (
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-muted-foreground hover:text-destructive"
          onClick={onClose}
          isLoading={isClosing}
        >
          {!isClosing && <XCircle className="h-4 w-4" />}
          Close ticket
        </Button>
      )}
    </div>
  );
}
