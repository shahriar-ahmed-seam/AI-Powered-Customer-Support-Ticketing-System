// ============================================================
// Shared Types for the AI Support Ticketing System
// ============================================================

export type UserRole = 'user' | 'agent' | 'admin';
export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  stripe_customer_id: string | null;
  is_premium: boolean;
  created_at: string;
  updated_at: string;
}

export interface Ticket {
  id: string;
  user_id: string;
  assigned_agent_id: string | null;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  is_paid_boost: boolean;
  tags: string[];
  created_at: string;
  updated_at: string;
  // Joined fields
  user?: Profile;
  assigned_agent?: Profile;
}

export interface Message {
  id: string;
  ticket_id: string;
  sender_id: string | null;
  content: string;
  is_ai_generated: boolean;
  metadata: Record<string, unknown>;
  created_at: string;
  // Joined fields
  sender?: Profile | null;
}

export interface KnowledgeBaseArticle {
  id: string;
  title: string;
  content: string;
  category: string | null;
  embedding?: number[] | null;
  created_at: string;
  updated_at: string;
  similarity?: number;
}

export interface CreateTicketInput {
  title: string;
  description: string;
  priority: TicketPriority;
}

export interface UpdateTicketInput {
  status?: TicketStatus;
  priority?: TicketPriority;
  assigned_agent_id?: string | null;
  is_paid_boost?: boolean;
  tags?: string[];
}

export interface CheckoutSessionResult {
  sessionId?: string;
  url?: string;
  success?: boolean;
  mock?: boolean;
}

export interface AIResponse {
  reply: string;
  sources: KnowledgeBaseArticle[];
  confidence: number;
}
