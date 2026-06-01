'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ticketService } from '@/lib/services/ticketService';
import { toast } from '@/hooks/use-toast';
import type { Message } from '@/lib/types';

interface UseTicketChatResult {
  messages: Message[];
  isLoading: boolean;
  isSending: boolean;
  /** Send a message as the given sender. Returns success so callers can react. */
  send: (senderId: string, content: string) => Promise<boolean>;
}

/**
 * Owns the chat lifecycle for a single ticket: initial load, realtime message
 * sync (de-duplicated by id), and optimistic-safe sending.
 */
export function useTicketChat(ticketId: string): UseTicketChatResult {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // Initial load
  useEffect(() => {
    let active = true;
    setIsLoading(true);
    ticketService
      .getMessages(ticketId)
      .then((data) => {
        if (active) setMessages(data);
      })
      .catch(() => {
        if (active) toast({ title: 'Failed to load messages', variant: 'destructive' });
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ticketId]);

  // Realtime — de-dupe by id (covers both optimistic and pushed copies)
  useEffect(() => {
    const unsubscribe = ticketService.subscribeToMessages(ticketId, (msg) => {
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    });
    return unsubscribe;
  }, [ticketId]);

  const send = useCallback(
    async (senderId: string, content: string): Promise<boolean> => {
      const trimmed = content.trim();
      if (!trimmed) return false;

      setIsSending(true);
      try {
        await ticketService.addMessage(ticketId, senderId, trimmed);
        return true;
      } catch {
        toast({ title: 'Failed to send message', variant: 'destructive' });
        return false;
      } finally {
        if (mounted.current) setIsSending(false);
      }
    },
    [ticketId]
  );

  return { messages, isLoading, isSending, send };
}
