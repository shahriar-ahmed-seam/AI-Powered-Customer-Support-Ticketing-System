/**
 * ticketService.ts
 * Abstraction layer for ticket CRUD and real-time operations.
 * Switches between Mock (Zustand + MockEventEmitter) and real Supabase.
 */

import type { RealtimeChannel } from '@supabase/supabase-js';
import type { Ticket, Message, CreateTicketInput, UpdateTicketInput, TicketStatus } from '../types';

const IS_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true';

// ============================================================
// MOCK IMPLEMENTATIONS
// ============================================================

async function mockGetUserTickets(userId: string): Promise<Ticket[]> {
  await new Promise((r) => setTimeout(r, 300));
  const { useMockStore } = await import('../../store/mockStore');
  return useMockStore.getState().getTickets(userId);
}

async function mockGetAllTickets(): Promise<Ticket[]> {
  await new Promise((r) => setTimeout(r, 300));
  const { useMockStore } = await import('../../store/mockStore');
  return useMockStore.getState().getTickets();
}

async function mockGetTicketById(id: string): Promise<Ticket | null> {
  await new Promise((r) => setTimeout(r, 200));
  const { useMockStore } = await import('../../store/mockStore');
  return useMockStore.getState().getTicketById(id) ?? null;
}

async function mockCreateTicket(
  userId: string,
  input: CreateTicketInput
): Promise<Ticket> {
  const { useMockStore } = await import('../../store/mockStore');
  return useMockStore.getState().createTicket({
    user_id: userId,
    title: input.title,
    description: input.description,
    priority: input.priority,
  });
}

async function mockUpdateTicket(
  id: string,
  updates: UpdateTicketInput
): Promise<Ticket> {
  const { useMockStore } = await import('../../store/mockStore');
  return useMockStore.getState().updateTicket(id, updates);
}

async function mockDeleteTicket(id: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 300));
  const { useMockStore } = await import('../../store/mockStore');
  useMockStore.getState().deleteTicket(id);
}

async function mockMoveTicket(id: string, newStatus: TicketStatus): Promise<Ticket> {
  const { useMockStore } = await import('../../store/mockStore');
  return useMockStore.getState().moveTicket(id, newStatus);
}

async function mockGetMessages(ticketId: string): Promise<Message[]> {
  await new Promise((r) => setTimeout(r, 200));
  const { useMockStore } = await import('../../store/mockStore');
  return useMockStore.getState().getMessages(ticketId);
}

async function mockAddMessage(
  ticketId: string,
  senderId: string | null,
  content: string,
  isAiGenerated = false,
  metadata: Record<string, unknown> = {}
): Promise<Message> {
  const { useMockStore } = await import('../../store/mockStore');
  return useMockStore.getState().addMessage({
    ticket_id: ticketId,
    sender_id: senderId,
    content,
    is_ai_generated: isAiGenerated,
    metadata,
  });
}

function mockSubscribeToTickets(
  callback: (ticket: Ticket) => void
): () => void {
  const { mockEventEmitter } = require('../../store/mockStore');
  const unsubInsert = mockEventEmitter.on(
    'ticket_inserted',
    (payload: { new: Ticket }) => callback(payload.new)
  );
  const unsubUpdate = mockEventEmitter.on(
    'ticket_updated',
    (payload: { new: Ticket }) => callback(payload.new)
  );
  return () => {
    unsubInsert();
    unsubUpdate();
  };
}

function mockSubscribeToMessages(
  ticketId: string,
  callback: (message: Message) => void
): () => void {
  const { mockEventEmitter } = require('../../store/mockStore');
  return mockEventEmitter.on(
    'message_inserted',
    (payload: { new: Message }) => {
      if (payload.new.ticket_id === ticketId) {
        callback(payload.new);
      }
    }
  );
}

// ============================================================
// REAL IMPLEMENTATIONS (Supabase)
// ============================================================

async function realGetUserTickets(userId: string): Promise<Ticket[]> {
  const { getSupabaseBrowserClient } = await import('../supabase');
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from('tickets')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return ((data as unknown) as Ticket[]) ?? [];
}

async function realGetAllTickets(): Promise<Ticket[]> {
  const { getSupabaseBrowserClient } = await import('../supabase');
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from('tickets')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return ((data as unknown) as Ticket[]) ?? [];
}

async function realGetTicketById(id: string): Promise<Ticket | null> {
  const { getSupabaseBrowserClient } = await import('../supabase');
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from('tickets')
    .select('*')
    .eq('id', id)
    .single();
  if (error) return null;
  return (data as unknown) as Ticket;
}

async function realCreateTicket(
  userId: string,
  input: CreateTicketInput
): Promise<Ticket> {
  const { getSupabaseBrowserClient } = await import('../supabase');
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from('tickets')
    .insert({
      user_id: userId,
      title: input.title,
      description: input.description,
      priority: input.priority,
      status: 'open' as const,
    })
    .select()
    .single();
  if (error) throw error;
  return (data as unknown) as Ticket;
}

async function realUpdateTicket(
  id: string,
  updates: UpdateTicketInput
): Promise<Ticket> {
  const { getSupabaseBrowserClient } = await import('../supabase');
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from('tickets')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return (data as unknown) as Ticket;
}

async function realDeleteTicket(id: string): Promise<void> {
  const { getSupabaseBrowserClient } = await import('../supabase');
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.from('tickets').delete().eq('id', id);
  if (error) throw error;
}

async function realMoveTicket(id: string, newStatus: TicketStatus): Promise<Ticket> {
  return realUpdateTicket(id, { status: newStatus });
}

async function realGetMessages(ticketId: string): Promise<Message[]> {
  const { getSupabaseBrowserClient } = await import('../supabase');
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('ticket_id', ticketId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return ((data as unknown) as Message[]) ?? [];
}

async function realAddMessage(
  ticketId: string,
  senderId: string | null,
  content: string,
  isAiGenerated = false,
  metadata: Record<string, unknown> = {}
): Promise<Message> {
  const { getSupabaseBrowserClient } = await import('../supabase');
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from('messages')
    .insert({
      ticket_id: ticketId,
      sender_id: senderId,
      content,
      is_ai_generated: isAiGenerated,
      metadata,
    })
    .select()
    .single();
  if (error) throw error;
  return (data as unknown) as Message;
}

function realSubscribeToTickets(callback: (ticket: Ticket) => void): () => void {
  let channel: RealtimeChannel | null = null;
  import('../supabase').then(({ getSupabaseBrowserClient }) => {
    const supabase = getSupabaseBrowserClient();
    channel = supabase
      .channel('tickets-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tickets' }, (payload) => {
        callback(payload.new as Ticket);
      })
      .subscribe();
  });
  return () => {
    if (channel) channel.unsubscribe();
  };
}

function realSubscribeToMessages(
  ticketId: string,
  callback: (message: Message) => void
): () => void {
  let channel: RealtimeChannel | null = null;
  import('../supabase').then(({ getSupabaseBrowserClient }) => {
    const supabase = getSupabaseBrowserClient();
    channel = supabase
      .channel(`messages-${ticketId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `ticket_id=eq.${ticketId}` },
        (payload) => callback(payload.new as Message)
      )
      .subscribe();
  });
  return () => {
    if (channel) channel.unsubscribe();
  };
}

// ============================================================
// EXPORTED SERVICE (conditional routing)
// ============================================================

export const ticketService = {
  getUserTickets: IS_MOCK ? mockGetUserTickets : realGetUserTickets,
  getAllTickets: IS_MOCK ? mockGetAllTickets : realGetAllTickets,
  getTicketById: IS_MOCK ? mockGetTicketById : realGetTicketById,
  createTicket: IS_MOCK ? mockCreateTicket : realCreateTicket,
  updateTicket: IS_MOCK ? mockUpdateTicket : realUpdateTicket,
  deleteTicket: IS_MOCK ? mockDeleteTicket : realDeleteTicket,
  moveTicket: IS_MOCK ? mockMoveTicket : realMoveTicket,
  getMessages: IS_MOCK ? mockGetMessages : realGetMessages,
  addMessage: IS_MOCK ? mockAddMessage : realAddMessage,
  subscribeToTickets: IS_MOCK ? mockSubscribeToTickets : realSubscribeToTickets,
  subscribeToMessages: IS_MOCK ? mockSubscribeToMessages : realSubscribeToMessages,
};
