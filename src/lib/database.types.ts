// Auto-generated Supabase database types placeholder
// Replace with output from: npx supabase gen types typescript --project-id YOUR_PROJECT_ID

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          role: 'user' | 'agent' | 'admin';
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          is_premium: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          role?: 'user' | 'agent' | 'admin';
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          is_premium?: boolean;
        };
        Update: {
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          role?: 'user' | 'agent' | 'admin';
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          is_premium?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      tickets: {
        Row: {
          id: string;
          user_id: string;
          assigned_agent_id: string | null;
          title: string;
          description: string;
          status: 'open' | 'in_progress' | 'resolved' | 'closed';
          priority: 'low' | 'medium' | 'high' | 'urgent';
          is_paid_boost: boolean;
          tags: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          assigned_agent_id?: string | null;
          title: string;
          description: string;
          status?: 'open' | 'in_progress' | 'resolved' | 'closed';
          priority?: 'low' | 'medium' | 'high' | 'urgent';
          is_paid_boost?: boolean;
          tags?: string[];
        };
        Update: {
          assigned_agent_id?: string | null;
          title?: string;
          description?: string;
          status?: 'open' | 'in_progress' | 'resolved' | 'closed';
          priority?: 'low' | 'medium' | 'high' | 'urgent';
          is_paid_boost?: boolean;
          tags?: string[];
          updated_at?: string;
        };
        Relationships: [];
      };
      messages: {
        Row: {
          id: string;
          ticket_id: string;
          sender_id: string | null;
          content: string;
          is_ai_generated: boolean;
          metadata: Record<string, unknown>;
          created_at: string;
        };
        Insert: {
          id?: string;
          ticket_id: string;
          sender_id?: string | null;
          content: string;
          is_ai_generated?: boolean;
          metadata?: Record<string, unknown>;
        };
        Update: {
          content?: string;
          is_ai_generated?: boolean;
          metadata?: Record<string, unknown>;
        };
        Relationships: [];
      };
      knowledge_base: {
        Row: {
          id: string;
          title: string;
          content: string;
          category: string | null;
          embedding: number[] | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          content: string;
          category?: string | null;
          embedding?: number[] | null;
        };
        Update: {
          title?: string;
          content?: string;
          category?: string | null;
          embedding?: number[] | null;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      match_knowledge_base: {
        Args: {
          query_embedding: number[];
          match_threshold?: number;
          match_count?: number;
        };
        Returns: {
          id: string;
          title: string;
          content: string;
          category: string;
          similarity: number;
        }[];
      };
      get_user_role: {
        Args: { user_id: string };
        Returns: 'user' | 'agent' | 'admin';
      };
    };
    Enums: {
      user_role: 'user' | 'agent' | 'admin';
      ticket_status: 'open' | 'in_progress' | 'resolved' | 'closed';
      ticket_priority: 'low' | 'medium' | 'high' | 'urgent';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
