'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Bot, Loader2, Lock, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useMockStore } from '@/store/mockStore';
import { useTicketChat } from '../hooks/useTicketChat';
import { MessageBubble } from './MessageBubble';
import type { TicketStatus } from '@/lib/types';

interface TicketChatProps {
  ticketId: string;
  ticketStatus: TicketStatus;
}

export function TicketChat({ ticketId, ticketStatus }: TicketChatProps) {
  const currentUser = useMockStore((s) => s.currentUser);
  const profiles = useMockStore((s) => s.profiles);

  const { messages, isLoading, isSending, send } = useTicketChat(ticketId);
  const [draft, setDraft] = useState('');
  const scrollAnchorRef = useRef<HTMLDivElement>(null);

  const isClosed = ticketStatus === 'closed';

  const profileNames = useMemo(
    () => new Map(profiles.map((p) => [p.id, p.full_name ?? p.email])),
    [profiles]
  );

  // Auto-scroll to newest message
  useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const submit = async () => {
    if (!currentUser || isClosed || !draft.trim()) return;
    const content = draft;
    setDraft('');
    const ok = await send(currentUser.id, content);
    if (!ok) setDraft(content); // restore on failure
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submit();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submit();
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Messages */}
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted/60">
              <Bot className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium">No messages yet</p>
              <p className="text-xs text-muted-foreground">
                The AI assistant will respond shortly after ticket creation.
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              profileNames={profileNames}
              currentUserId={currentUser?.id ?? ''}
            />
          ))
        )}
        <div ref={scrollAnchorRef} />
      </div>

      {/* Composer */}
      <div className="surface-glass border-t border-border p-3">
        {isClosed ? (
          <div className="flex items-center justify-center gap-2 py-2 text-sm text-muted-foreground">
            <Lock className="h-4 w-4" />
            This ticket is closed. Open a new ticket to continue.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex items-end gap-2">
            <Textarea
              placeholder="Type your message…  (Enter to send, Shift+Enter for a new line)"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={2}
              className="resize-none"
              disabled={isSending}
              aria-label="Message"
            />
            <Button
              type="submit"
              size="icon"
              className="shrink-0"
              isLoading={isSending}
              disabled={!draft.trim()}
              aria-label="Send message"
            >
              {!isSending && <Send className="h-4 w-4" />}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
