-- ============================================================
-- AI-Powered Customer Support Ticketing System
-- Supabase Schema + RLS Policies
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Enable pgvector extension for KB embeddings
CREATE EXTENSION IF NOT EXISTS vector;

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE user_role AS ENUM ('user', 'agent', 'admin');
CREATE TYPE ticket_status AS ENUM ('open', 'in_progress', 'resolved', 'closed');
CREATE TYPE ticket_priority AS ENUM ('low', 'medium', 'high', 'urgent');

-- ============================================================
-- TABLES
-- ============================================================

-- 1. Profiles (extends auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role user_role NOT NULL DEFAULT 'user',
  stripe_customer_id TEXT,
  is_premium BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tickets
CREATE TABLE public.tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  assigned_agent_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status ticket_status NOT NULL DEFAULT 'open',
  priority ticket_priority NOT NULL DEFAULT 'medium',
  is_paid_boost BOOLEAN NOT NULL DEFAULT false,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Messages
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  is_ai_generated BOOLEAN NOT NULL DEFAULT false,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Knowledge Base
CREATE TABLE public.knowledge_base (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT,
  embedding vector(1536),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX tickets_user_id_idx ON public.tickets(user_id);
CREATE INDEX tickets_status_idx ON public.tickets(status);
CREATE INDEX tickets_priority_idx ON public.tickets(priority);
CREATE INDEX messages_ticket_id_idx ON public.messages(ticket_id);
CREATE INDEX messages_created_at_idx ON public.messages(created_at);
CREATE INDEX knowledge_base_embedding_idx ON public.knowledge_base USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- ============================================================
-- FUNCTIONS
-- ============================================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Semantic KB search function
CREATE OR REPLACE FUNCTION public.match_knowledge_base(
  query_embedding vector(1536),
  match_threshold FLOAT DEFAULT 0.7,
  match_count INT DEFAULT 5
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  content TEXT,
  category TEXT,
  similarity FLOAT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    kb.id,
    kb.title,
    kb.content,
    kb.category,
    1 - (kb.embedding <=> query_embedding) AS similarity
  FROM public.knowledge_base kb
  WHERE 1 - (kb.embedding <=> query_embedding) > match_threshold
  ORDER BY kb.embedding <=> query_embedding
  LIMIT match_count;
END;
$$ LANGUAGE plpgsql;

-- Helper: get user role
CREATE OR REPLACE FUNCTION public.get_user_role(user_id UUID)
RETURNS user_role AS $$
  SELECT role FROM public.profiles WHERE id = user_id;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================
-- TRIGGERS
-- ============================================================

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TRIGGER tickets_updated_at
  BEFORE UPDATE ON public.tickets
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER knowledge_base_updated_at
  BEFORE UPDATE ON public.knowledge_base
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_base ENABLE ROW LEVEL SECURITY;

-- ---- PROFILES POLICIES ----

-- Users can read their own profile
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

-- Agents and Admins can read all profiles
CREATE POLICY "profiles_select_agent_admin" ON public.profiles
  FOR SELECT
  USING (
    public.get_user_role(auth.uid()) IN ('agent', 'admin')
  );

-- Users can update their own profile (not role)
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()));

-- Admins can update any profile
CREATE POLICY "profiles_update_admin" ON public.profiles
  FOR UPDATE
  USING (public.get_user_role(auth.uid()) = 'admin');

-- ---- TICKETS POLICIES ----

-- Users can read their own tickets
CREATE POLICY "tickets_select_own" ON public.tickets
  FOR SELECT
  USING (auth.uid() = user_id);

-- Agents and Admins can read all tickets
CREATE POLICY "tickets_select_agent_admin" ON public.tickets
  FOR SELECT
  USING (public.get_user_role(auth.uid()) IN ('agent', 'admin'));

-- Users can insert their own tickets
CREATE POLICY "tickets_insert_own" ON public.tickets
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own tickets (limited fields)
CREATE POLICY "tickets_update_own" ON public.tickets
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Agents can update any ticket (status, priority, assignment)
CREATE POLICY "tickets_update_agent" ON public.tickets
  FOR UPDATE
  USING (public.get_user_role(auth.uid()) = 'agent');

-- Admins have full access to tickets
CREATE POLICY "tickets_all_admin" ON public.tickets
  FOR ALL
  USING (public.get_user_role(auth.uid()) = 'admin');

-- Users can delete their own tickets (only if open)
CREATE POLICY "tickets_delete_own" ON public.tickets
  FOR DELETE
  USING (auth.uid() = user_id AND status = 'open');

-- ---- MESSAGES POLICIES ----

-- Users can read messages for their own tickets
CREATE POLICY "messages_select_own_ticket" ON public.messages
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.tickets
      WHERE tickets.id = messages.ticket_id
        AND tickets.user_id = auth.uid()
    )
  );

-- Agents and Admins can read all messages
CREATE POLICY "messages_select_agent_admin" ON public.messages
  FOR SELECT
  USING (public.get_user_role(auth.uid()) IN ('agent', 'admin'));

-- Users can insert messages into their own tickets
CREATE POLICY "messages_insert_own_ticket" ON public.messages
  FOR INSERT
  WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
      SELECT 1 FROM public.tickets
      WHERE tickets.id = messages.ticket_id
        AND tickets.user_id = auth.uid()
    )
  );

-- Agents can insert messages into any ticket
CREATE POLICY "messages_insert_agent" ON public.messages
  FOR INSERT
  WITH CHECK (
    public.get_user_role(auth.uid()) IN ('agent', 'admin')
  );

-- Service role can insert AI-generated messages (no sender_id)
CREATE POLICY "messages_insert_ai" ON public.messages
  FOR INSERT
  WITH CHECK (is_ai_generated = true AND sender_id IS NULL);

-- ---- KNOWLEDGE BASE POLICIES ----

-- Everyone authenticated can read KB
CREATE POLICY "kb_select_authenticated" ON public.knowledge_base
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Only admins can modify KB
CREATE POLICY "kb_all_admin" ON public.knowledge_base
  FOR ALL
  USING (public.get_user_role(auth.uid()) = 'admin');

-- ============================================================
-- REALTIME SUBSCRIPTIONS
-- ============================================================

-- Enable Realtime for tickets and messages tables
BEGIN;
  -- Remove the supabase_realtime publication if it exists and recreate
  DROP PUBLICATION IF EXISTS supabase_realtime;
  CREATE PUBLICATION supabase_realtime FOR TABLE public.tickets, public.messages;
COMMIT;

-- ============================================================
-- SEED DATA (Sample Knowledge Base Articles)
-- ============================================================

INSERT INTO public.knowledge_base (title, content, category) VALUES
(
  'How to reset your password',
  'To reset your password: 1) Click "Forgot Password" on the login page. 2) Enter your email address. 3) Check your inbox for a reset link (check spam if not received). 4) Click the link and enter a new password. 5) Log in with your new credentials. If you still cannot log in, contact support.',
  'account'
),
(
  'Billing and subscription management',
  'To manage your subscription: 1) Go to Settings > Billing. 2) You can upgrade, downgrade, or cancel your plan. 3) Invoices are available under "Invoice History". 4) For refund requests, contact billing@support.com within 30 days. Premium subscribers enjoy priority support with a 2-hour SLA.',
  'billing'
),
(
  'How to create and manage support tickets',
  'Creating a ticket: 1) Click "New Ticket" from your dashboard. 2) Provide a descriptive title and detailed description. 3) Select the appropriate priority. 4) Submit - our AI will analyze and suggest solutions instantly. You can reply directly in the ticket thread. Ticket statuses: Open → In Progress → Resolved → Closed.',
  'tickets'
),
(
  'API integration troubleshooting',
  'Common API issues: 1) 401 Unauthorized - Check your API key is valid and not expired. Regenerate via Settings > API Keys. 2) Rate limits - Free tier: 100 req/min, Premium: 1000 req/min. 3) 500 errors - Check our status page at status.example.com. 4) Webhook failures - Ensure your endpoint returns 200 within 5 seconds.',
  'technical'
),
(
  'Account security and 2FA setup',
  'To enable Two-Factor Authentication: 1) Go to Settings > Security. 2) Click "Enable 2FA". 3) Scan the QR code with Google Authenticator or Authy. 4) Enter the 6-digit code to confirm. 5) Save your backup codes in a secure location. To disable 2FA, go to the same page and click "Disable". Note: admins cannot disable 2FA.',
  'security'
);

-- Note: Embeddings are generated programmatically and not seeded here.
-- Run your embedding generation script after inserting KB articles.
