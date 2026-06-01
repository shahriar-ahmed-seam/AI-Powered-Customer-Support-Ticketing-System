import { create } from 'zustand';
import { devtools, subscribeWithSelector } from 'zustand/middleware';
import type { Profile, Ticket, Message, KnowledgeBaseArticle, TicketStatus } from '../lib/types';
import {
  MOCK_USERS,
  MOCK_TICKETS,
  MOCK_MESSAGES,
  MOCK_KNOWLEDGE_BASE,
  MOCK_CURRENT_USER_ID,
  generateId,
  generateTimestamp,
} from '../lib/mockData';

// ============================================================
//  Mock Event Emitter for simulating Supabase Realtime
// ============================================================

type RealtimeEvent = 'ticket_updated' | 'message_inserted' | 'ticket_inserted';
type RealtimeCallback = (payload: Record<string, unknown>) => void;

class MockEventEmitter {
  private listeners: Map<string, RealtimeCallback[]> = new Map();

  on(event: RealtimeEvent, callback: RealtimeCallback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
    return () => this.off(event, callback);
  }

  off(event: RealtimeEvent, callback: RealtimeCallback) {
    const cbs = this.listeners.get(event) || [];
    this.listeners.set(event, cbs.filter((cb) => cb !== callback));
  }

  emit(event: RealtimeEvent, payload: Record<string, unknown>) {
    (this.listeners.get(event) || []).forEach((cb) => cb(payload));
  }
}

export const mockEventEmitter = new MockEventEmitter();

// ============================================================
//  Store Interface
// ============================================================

interface MockState {
  // Auth
  currentUserId: string;
  currentUser: Profile | null;

  // Data
  profiles: Profile[];
  tickets: Ticket[];
  messages: Message[];
  knowledgeBase: KnowledgeBaseArticle[];

  // UI State
  isLoading: boolean;
  error: string | null;

  // Auth Actions
  login: (email: string, password: string) => Promise<Profile>;
  loginAsAgent: () => Promise<Profile>;
  logout: () => void;

  // Profile Actions
  updateProfile: (id: string, updates: Partial<Profile>) => Promise<Profile>;
  setPremium: (userId: string, isPremium: boolean) => void;

  // Ticket Actions
  getTickets: (userId?: string) => Ticket[];
  getTicketById: (id: string) => Ticket | undefined;
  createTicket: (data: {
    user_id: string;
    title: string;
    description: string;
    priority: Ticket['priority'];
  }) => Promise<Ticket>;
  updateTicket: (id: string, updates: Partial<Ticket>) => Promise<Ticket>;
  deleteTicket: (id: string) => void;
  moveTicket: (id: string, newStatus: TicketStatus) => Promise<Ticket>;

  // Message Actions
  getMessages: (ticketId: string) => Message[];
  addMessage: (data: {
    ticket_id: string;
    sender_id: string | null;
    content: string;
    is_ai_generated?: boolean;
    metadata?: Record<string, unknown>;
  }) => Promise<Message>;

  // KB Actions
  searchKnowledgeBase: (query: string) => KnowledgeBaseArticle[];
}

// ============================================================
//  Store Implementation
// ============================================================

export const useMockStore = create<MockState>()(
  devtools(
    subscribeWithSelector((set, get) => ({
      // ---- Initial State ----
      currentUserId: MOCK_CURRENT_USER_ID,
      currentUser: MOCK_USERS.find((u) => u.id === MOCK_CURRENT_USER_ID) ?? null,
      profiles: [...MOCK_USERS],
      tickets: [...MOCK_TICKETS],
      messages: [...MOCK_MESSAGES],
      knowledgeBase: [...MOCK_KNOWLEDGE_BASE],
      isLoading: false,
      error: null,

      // ---- Auth Actions ----
      login: async (email: string, _password: string) => {
        await new Promise((r) => setTimeout(r, 600));
        const user = get().profiles.find((p) => p.email === email);
        if (!user) {
          throw new Error('Invalid email or password');
        }
        set({ currentUserId: user.id, currentUser: user });
        return user;
      },

      loginAsAgent: async () => {
        await new Promise((r) => setTimeout(r, 400));
        const agent = get().profiles.find((p) => p.role === 'agent')!;
        set({ currentUserId: agent.id, currentUser: agent });
        return agent;
      },

      logout: () => {
        set({ currentUserId: '', currentUser: null });
      },

      // ---- Profile Actions ----
      updateProfile: async (id: string, updates: Partial<Profile>) => {
        await new Promise((r) => setTimeout(r, 400));
        let updated: Profile | null = null;
        set((state) => {
          const profiles = state.profiles.map((p) => {
            if (p.id === id) {
              updated = { ...p, ...updates, updated_at: generateTimestamp() };
              return updated;
            }
            return p;
          });
          return {
            profiles,
            currentUser: state.currentUserId === id ? updated : state.currentUser,
          };
        });
        if (!updated) throw new Error('Profile not found');
        return updated;
      },

      setPremium: (userId: string, isPremium: boolean) => {
        set((state) => ({
          profiles: state.profiles.map((p) =>
            p.id === userId ? { ...p, is_premium: isPremium, updated_at: generateTimestamp() } : p
          ),
          currentUser:
            state.currentUserId === userId
              ? { ...state.currentUser!, is_premium: isPremium }
              : state.currentUser,
        }));
      },

      // ---- Ticket Actions ----
      getTickets: (userId?: string) => {
        const { tickets } = get();
        if (userId) {
          return tickets.filter((t) => t.user_id === userId);
        }
        return tickets;
      },

      getTicketById: (id: string) => {
        return get().tickets.find((t) => t.id === id);
      },

      createTicket: async (data) => {
        await new Promise((r) => setTimeout(r, 500));
        const newTicket: Ticket = {
          id: generateId('ticket'),
          user_id: data.user_id,
          assigned_agent_id: null,
          title: data.title,
          description: data.description,
          status: 'open',
          priority: data.priority,
          is_paid_boost: false,
          tags: [],
          created_at: generateTimestamp(),
          updated_at: generateTimestamp(),
        };
        set((state) => ({ tickets: [newTicket, ...state.tickets] }));
        mockEventEmitter.emit('ticket_inserted', { new: newTicket });
        return newTicket;
      },

      updateTicket: async (id: string, updates: Partial<Ticket>) => {
        await new Promise((r) => setTimeout(r, 350));
        let updated: Ticket | null = null;
        set((state) => {
          const tickets = state.tickets.map((t) => {
            if (t.id === id) {
              updated = { ...t, ...updates, updated_at: generateTimestamp() };
              return updated;
            }
            return t;
          });
          return { tickets };
        });
        if (!updated) throw new Error('Ticket not found');
        mockEventEmitter.emit('ticket_updated', { new: updated });
        return updated;
      },

      deleteTicket: (id: string) => {
        set((state) => ({ tickets: state.tickets.filter((t) => t.id !== id) }));
      },

      moveTicket: async (id: string, newStatus: TicketStatus) => {
        return get().updateTicket(id, { status: newStatus });
      },

      // ---- Message Actions ----
      getMessages: (ticketId: string) => {
        return get().messages.filter((m) => m.ticket_id === ticketId);
      },

      addMessage: async (data) => {
        await new Promise((r) => setTimeout(r, 250));
        const newMessage: Message = {
          id: generateId('msg'),
          ticket_id: data.ticket_id,
          sender_id: data.sender_id,
          content: data.content,
          is_ai_generated: data.is_ai_generated ?? false,
          metadata: data.metadata ?? {},
          created_at: generateTimestamp(),
        };
        set((state) => ({ messages: [...state.messages, newMessage] }));
        mockEventEmitter.emit('message_inserted', { new: newMessage });
        return newMessage;
      },

      // ---- KB Actions ----
      searchKnowledgeBase: (query: string) => {
        const q = query.toLowerCase();
        return get().knowledgeBase.filter(
          (kb) =>
            kb.title.toLowerCase().includes(q) ||
            kb.content.toLowerCase().includes(q) ||
            (kb.category && kb.category.toLowerCase().includes(q))
        );
      },
    })),
    { name: 'mock-support-store' }
  )
);
