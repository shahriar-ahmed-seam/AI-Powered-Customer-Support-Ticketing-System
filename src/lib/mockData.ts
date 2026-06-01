import type { Profile, Ticket, Message, KnowledgeBaseArticle } from './types';

// ============================================================
// MOCK DATA - Robust dummy database state for development
// ============================================================

export const MOCK_USERS: Profile[] = [
  {
    id: 'user-001',
    email: 'alice@example.com',
    full_name: 'Alice Johnson',
    avatar_url: null,
    role: 'user',
    stripe_customer_id: 'cus_mock_alice',
    is_premium: false,
    created_at: '2025-01-15T10:00:00Z',
    updated_at: '2025-01-15T10:00:00Z',
  },
  {
    id: 'user-002',
    email: 'bob@example.com',
    full_name: 'Bob Smith',
    avatar_url: null,
    role: 'user',
    stripe_customer_id: 'cus_mock_bob',
    is_premium: true,
    created_at: '2025-01-10T08:00:00Z',
    updated_at: '2025-02-01T12:00:00Z',
  },
  {
    id: 'agent-001',
    email: 'carol@support.com',
    full_name: 'Carol Williams',
    avatar_url: null,
    role: 'agent',
    stripe_customer_id: null,
    is_premium: false,
    created_at: '2024-12-01T09:00:00Z',
    updated_at: '2024-12-01T09:00:00Z',
  },
  {
    id: 'admin-001',
    email: 'admin@support.com',
    full_name: 'Super Admin',
    avatar_url: null,
    role: 'admin',
    stripe_customer_id: null,
    is_premium: false,
    created_at: '2024-11-01T09:00:00Z',
    updated_at: '2024-11-01T09:00:00Z',
  },
];

export const MOCK_TICKETS: Ticket[] = [
  {
    id: 'ticket-001',
    user_id: 'user-001',
    assigned_agent_id: 'agent-001',
    title: 'Cannot login to my account',
    description:
      'I have been trying to login for the past hour but keep getting an "invalid credentials" error even though I am sure my password is correct. I tried resetting it but the reset email never arrived.',
    status: 'in_progress',
    priority: 'high',
    is_paid_boost: false,
    tags: ['login', 'authentication'],
    created_at: '2026-02-25T09:00:00Z',
    updated_at: '2026-02-25T11:30:00Z',
  },
  {
    id: 'ticket-002',
    user_id: 'user-001',
    assigned_agent_id: null,
    title: 'Billing charge discrepancy',
    description:
      'I was charged $58 this month but my plan is $29/month. There seems to be a duplicate charge on my credit card statement.',
    status: 'open',
    priority: 'urgent',
    is_paid_boost: true,
    tags: ['billing', 'charge'],
    created_at: '2026-02-26T14:00:00Z',
    updated_at: '2026-02-26T14:00:00Z',
  },
  {
    id: 'ticket-003',
    user_id: 'user-002',
    assigned_agent_id: 'agent-001',
    title: 'API rate limit exceeded unexpectedly',
    description:
      'We are getting 429 errors even though our usage is well within the Premium plan limits. Our API key is valid and we are on the Premium tier.',
    status: 'open',
    priority: 'high',
    is_paid_boost: false,
    tags: ['api', 'rate-limit'],
    created_at: '2026-02-27T08:00:00Z',
    updated_at: '2026-02-27T08:00:00Z',
  },
  {
    id: 'ticket-004',
    user_id: 'user-002',
    assigned_agent_id: null,
    title: 'Feature request: Dark mode for dashboard',
    description:
      'Would love to see a dark mode option in the dashboard. Many team members work late and the bright white interface is straining.',
    status: 'resolved',
    priority: 'low',
    is_paid_boost: false,
    tags: ['feature-request', 'ui'],
    created_at: '2026-02-20T10:00:00Z',
    updated_at: '2026-02-28T09:00:00Z',
  },
  {
    id: 'ticket-005',
    user_id: 'user-001',
    assigned_agent_id: 'agent-001',
    title: 'Integration with Slack not working',
    description:
      'The Slack integration stopped sending notifications 3 days ago. Webhooks are configured correctly and have been working fine for months.',
    status: 'in_progress',
    priority: 'medium',
    is_paid_boost: false,
    tags: ['integration', 'slack'],
    created_at: '2026-02-24T16:00:00Z',
    updated_at: '2026-02-27T12:00:00Z',
  },
  {
    id: 'ticket-006',
    user_id: 'user-002',
    assigned_agent_id: null,
    title: 'Export to CSV producing empty files',
    description:
      'When I try to export my data to CSV the download starts but the file is always empty (0 bytes). I have tried different browsers.',
    status: 'closed',
    priority: 'medium',
    is_paid_boost: false,
    tags: ['export', 'bug'],
    created_at: '2026-02-15T11:00:00Z',
    updated_at: '2026-02-18T14:00:00Z',
  },
];

export const MOCK_MESSAGES: Message[] = [
  // Ticket 001 thread
  {
    id: 'msg-001',
    ticket_id: 'ticket-001',
    sender_id: 'user-001',
    content:
      'I have been trying to login for the past hour but keep getting an "invalid credentials" error even though I am sure my password is correct.',
    is_ai_generated: false,
    metadata: {},
    created_at: '2026-02-25T09:00:00Z',
  },
  {
    id: 'msg-002',
    ticket_id: 'ticket-001',
    sender_id: null,
    content:
      "Hi Alice! Thanks for reaching out. Based on your issue, here are some steps that typically resolve login problems:\n\n**1. Reset your password:**\n- Go to the login page and click \"Forgot Password\"\n- Enter your email `alice@example.com`\n- Check your spam folder if the email doesn't arrive within 5 minutes\n\n**2. Clear browser cache:**\n- Press Ctrl+Shift+Delete (Windows) or Cmd+Shift+Delete (Mac)\n- Clear cookies and cache, then try again\n\n**3. Try Incognito mode:**\n- Open a private/incognito window to rule out browser extension conflicts\n\nIf none of these work, our agent will follow up shortly. 🤖",
    is_ai_generated: true,
    metadata: { kb_sources: ['How to reset your password'], confidence: 0.92 },
    created_at: '2026-02-25T09:00:05Z',
  },
  {
    id: 'msg-003',
    ticket_id: 'ticket-001',
    sender_id: 'user-001',
    content: 'I tried the password reset but the email never arrives. I checked spam too.',
    is_ai_generated: false,
    metadata: {},
    created_at: '2026-02-25T09:15:00Z',
  },
  {
    id: 'msg-004',
    ticket_id: 'ticket-001',
    sender_id: 'agent-001',
    content:
      "Hi Alice, I'm Carol from the support team. I've checked your account and I can see the issue - your email was blacklisted due to a previous bounce. I've whitelisted it now. Please try resetting your password again - the email should arrive within 2 minutes.",
    is_ai_generated: false,
    metadata: {},
    created_at: '2026-02-25T11:30:00Z',
  },
  // Ticket 002 thread
  {
    id: 'msg-005',
    ticket_id: 'ticket-002',
    sender_id: 'user-001',
    content:
      'I was charged $58 this month but my plan is $29/month. There seems to be a duplicate charge.',
    is_ai_generated: false,
    metadata: {},
    created_at: '2026-02-26T14:00:00Z',
  },
  {
    id: 'msg-006',
    ticket_id: 'ticket-002',
    sender_id: null,
    content:
      "Hi Alice! I understand how concerning an unexpected charge can be. Here's what I found in our knowledge base:\n\n**Common reasons for billing discrepancies:**\n- **Plan upgrade mid-cycle:** If you upgraded during the billing period, you may see a prorated charge for the remainder of the month plus your new plan amount.\n- **Pending refund:** Sometimes a previous refund shows as a separate charge before it's processed.\n- **Tax application:** Depending on your region, taxes may have been applied to your subscription.\n\n**Immediate steps:**\n1. Check your invoice details at Settings > Billing > Invoice History\n2. Look for any plan changes in the last 30 days\n\nA billing specialist will review your account urgently given your **Paid Boost** status. 🚀",
    is_ai_generated: true,
    metadata: { kb_sources: ['Billing and subscription management'], confidence: 0.88 },
    created_at: '2026-02-26T14:00:05Z',
  },
  // Ticket 003 thread
  {
    id: 'msg-007',
    ticket_id: 'ticket-003',
    sender_id: 'user-002',
    content:
      'We are getting 429 errors even though our usage is well within the Premium plan limits.',
    is_ai_generated: false,
    metadata: {},
    created_at: '2026-02-27T08:00:00Z',
  },
  {
    id: 'msg-008',
    ticket_id: 'ticket-003',
    sender_id: null,
    content:
      "Hi Bob! I can help with API rate limit issues. Here's what to check:\n\n**Diagnosing rate limit errors:**\n\n1. **Check response headers:** The `X-RateLimit-Remaining` and `X-RateLimit-Reset` headers show your current usage\n2. **Verify API key tier:** Run `GET /api/v1/me` to confirm your key is attached to the Premium plan\n3. **Distributed systems:** If you're running multiple servers, they all share the same rate limit pool\n4. **Burst vs sustained:** Premium allows 1000 req/min sustained, but very short bursts over 100 req/second may still trigger limits\n\n**Quick fix:** Implement exponential backoff - retry failed requests after 1s, 2s, 4s delays.\n\nI've escalated this to a senior technical agent since you're on Premium. ⚡",
    is_ai_generated: true,
    metadata: { kb_sources: ['API integration troubleshooting'], confidence: 0.91 },
    created_at: '2026-02-27T08:00:05Z',
  },
];

export const MOCK_KNOWLEDGE_BASE: KnowledgeBaseArticle[] = [
  {
    id: 'kb-001',
    title: 'How to reset your password',
    content:
      'To reset your password: 1) Click "Forgot Password" on the login page. 2) Enter your email address. 3) Check your inbox for a reset link (check spam if not received). 4) Click the link and enter a new password. 5) Log in with your new credentials. If you still cannot log in, contact support.',
    category: 'account',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'kb-002',
    title: 'Billing and subscription management',
    content:
      'To manage your subscription: 1) Go to Settings > Billing. 2) You can upgrade, downgrade, or cancel your plan. 3) Invoices are available under "Invoice History". 4) For refund requests, contact billing@support.com within 30 days. Premium subscribers enjoy priority support with a 2-hour SLA.',
    category: 'billing',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'kb-003',
    title: 'How to create and manage support tickets',
    content:
      'Creating a ticket: 1) Click "New Ticket" from your dashboard. 2) Provide a descriptive title and detailed description. 3) Select the appropriate priority. 4) Submit - our AI will analyze and suggest solutions instantly. You can reply directly in the ticket thread. Ticket statuses: Open → In Progress → Resolved → Closed.',
    category: 'tickets',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'kb-004',
    title: 'API integration troubleshooting',
    content:
      'Common API issues: 1) 401 Unauthorized - Check your API key is valid and not expired. Regenerate via Settings > API Keys. 2) Rate limits - Free tier: 100 req/min, Premium: 1000 req/min. 3) 500 errors - Check our status page at status.example.com. 4) Webhook failures - Ensure your endpoint returns 200 within 5 seconds.',
    category: 'technical',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
  {
    id: 'kb-005',
    title: 'Account security and 2FA setup',
    content:
      'To enable Two-Factor Authentication: 1) Go to Settings > Security. 2) Click "Enable 2FA". 3) Scan the QR code with Google Authenticator or Authy. 4) Enter the 6-digit code to confirm. 5) Save your backup codes in a secure location. Admins cannot disable 2FA.',
    category: 'security',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
  },
];

export const MOCK_CURRENT_USER_ID = 'user-001';
export const MOCK_AGENT_USER_ID = 'agent-001';

// Utility functions for mock data manipulation
export function generateId(prefix = 'id'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function generateTimestamp(): string {
  return new Date().toISOString();
}
