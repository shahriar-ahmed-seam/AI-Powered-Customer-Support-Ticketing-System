/**
 * aiService.ts
 * Abstraction layer for AI-powered ticket triage and KB search.
 * Mock mode: returns canned AI responses with simulated latency.
 * Real mode: uses LangChain.js + OpenAI for semantic analysis.
 */

import type { AIResponse, KnowledgeBaseArticle } from '../types';

const IS_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true';

// ============================================================
// MOCK IMPLEMENTATIONS
// ============================================================

const MOCK_AI_RESPONSES = [
  {
    pattern: /(login|password|sign.?in|authenticate|credentials)/i,
    reply: (title: string) => `Hi! Thanks for submitting your ticket about "${title}".

I've analyzed your issue and searched our knowledge base. Here are the most likely solutions:

**🔑 Authentication Troubleshooting:**

1. **Reset your password** — Go to the login page, click "Forgot Password", and follow the instructions. Check your spam folder if the email doesn't arrive within 5 minutes.

2. **Clear browser cache** — Stale session data can sometimes prevent login. Press \`Ctrl+Shift+Delete\` and clear cookies/cache.

3. **Try a different browser** — If your issue persists, test with incognito mode or a different browser to rule out extension conflicts.

4. **Check Caps Lock** — Ensure your Caps Lock is off when entering your password.

If none of these resolve your issue, a human agent will follow up with you shortly. 

— *AI Support Assistant* 🤖`,
    sources: ['kb-001'],
    confidence: 0.92,
  },
  {
    pattern: /(billing|charge|payment|invoice|subscription|refund|price)/i,
    reply: (title: string) => `Hi! I see you have a billing question about "${title}".

Here's what I found that may help:

**💳 Billing & Payments:**

1. **View your invoices** — Navigate to Settings → Billing → Invoice History to see all charges and download PDF invoices.

2. **Understanding charges** — If you upgraded mid-cycle, you'll see a prorated charge for the remaining period plus the new plan amount.

3. **Request a refund** — We offer refunds within 30 days of charge. Email **billing@support.com** with your invoice number.

4. **Manage your subscription** — You can upgrade, downgrade, or cancel anytime from Settings → Billing.

A billing specialist will review your account. Premium members receive priority billing support with a **2-hour SLA**. ⚡

— *AI Support Assistant* 🤖`,
    sources: ['kb-002'],
    confidence: 0.88,
  },
  {
    pattern: /(api|integration|webhook|endpoint|rate.?limit|429|401|403)/i,
    reply: (title: string) => `Hi! I've identified this as a technical/API issue related to "${title}".

Here's the technical guidance from our knowledge base:

**⚙️ API & Integration Help:**

1. **401 Unauthorized** — Your API key may be expired. Regenerate it at Settings → API Keys and update your integration.

2. **429 Rate Limited** — Check your plan limits: Free: 100 req/min | Premium: 1,000 req/min. Implement exponential backoff (retry after 1s, 2s, 4s).

3. **500 Server Errors** — Check our status page: **status.example.com**. If it shows operational, include your request ID in this ticket.

4. **Webhook failures** — Your endpoint must return HTTP 200 within 5 seconds. Check your server logs for timeout issues.

**Useful headers to inspect:**
- \`X-RateLimit-Remaining\` – remaining requests
- \`X-RateLimit-Reset\` – timestamp when limit resets
- \`X-Request-ID\` – include this when contacting support

— *AI Support Assistant* 🤖`,
    sources: ['kb-004'],
    confidence: 0.91,
  },
  {
    pattern: /(2fa|two.?factor|security|hack|breach|unauthorized.?access)/i,
    reply: (title: string) => `Hi! This appears to be a security-related inquiry about "${title}".

**🔒 Account Security:**

1. **Enable 2FA immediately** — Go to Settings → Security → Enable 2FA. Use Google Authenticator or Authy.

2. **If your account was compromised:** 
   - Change your password immediately
   - Revoke all active sessions (Settings → Security → Active Sessions)
   - Regenerate your API keys
   - Enable 2FA if not already active

3. **Backup codes** — Save your 2FA backup codes securely. Without them, you may be locked out if you lose your device.

4. **Suspicious activity** — If you see login attempts you didn't make, our security team will review your account logs urgently.

This has been flagged as high priority for our security team. 🚨

— *AI Support Assistant* 🤖`,
    sources: ['kb-005'],
    confidence: 0.94,
  },
  {
    // Default fallback
    pattern: /.*/,
    reply: (title: string) => `Hi! Thanks for reaching out about "${title}".

I've analyzed your query and searched our knowledge base. While I couldn't find an exact match for your specific issue, here's what I recommend:

**📋 General Troubleshooting Steps:**

1. **Check our documentation** — Visit our help center for step-by-step guides on common issues.

2. **Provide more details** — To help us resolve this faster, please include:
   - The exact error message you're seeing (if any)
   - Steps to reproduce the issue
   - Your browser and OS version
   - When the issue first started

3. **Check system status** — Visit **status.example.com** to ensure there are no ongoing incidents affecting your experience.

A human support agent will review your ticket and respond within **4 hours** (or **1 hour** for Premium members). ✨

— *AI Support Assistant* 🤖`,
    sources: ['kb-003'],
    confidence: 0.65,
  },
];

async function mockAnalyzeTicket(
  title: string,
  description: string
): Promise<AIResponse> {
  // Simulate AI processing time
  await new Promise((r) => setTimeout(r, 1500));

  const combined = `${title} ${description}`;
  const match =
    MOCK_AI_RESPONSES.find((r) => r.pattern.test(combined)) ??
    MOCK_AI_RESPONSES[MOCK_AI_RESPONSES.length - 1];

  const { useMockStore } = await import('../../store/mockStore');
  const { knowledgeBase } = useMockStore.getState();

  const sources = knowledgeBase.filter((kb) => match.sources.includes(kb.id));

  return {
    reply: match.reply(title),
    sources,
    confidence: match.confidence,
  };
}

async function mockSearchKnowledgeBase(query: string): Promise<KnowledgeBaseArticle[]> {
  await new Promise((r) => setTimeout(r, 400));
  const { useMockStore } = await import('../../store/mockStore');
  return useMockStore.getState().searchKnowledgeBase(query);
}

// ============================================================
// REAL IMPLEMENTATIONS — delegates to API routes (server-side LangChain + OpenAI)
// ============================================================

async function realAnalyzeTicket(
  title: string,
  description: string
): Promise<AIResponse> {
  const res = await fetch('/api/ai/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'AI analysis failed' }));
    throw new Error(err.error ?? 'AI analysis failed');
  }
  return res.json() as Promise<AIResponse>;
}

async function realSearchKnowledgeBase(query: string): Promise<KnowledgeBaseArticle[]> {
  const res = await fetch('/api/ai/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) return [];
  return res.json() as Promise<KnowledgeBaseArticle[]>;
}

// ============================================================
// EXPORTED SERVICE (conditional routing)
// ============================================================

export const aiService = {
  analyzeTicket: IS_MOCK ? mockAnalyzeTicket : realAnalyzeTicket,
  searchKnowledgeBase: IS_MOCK ? mockSearchKnowledgeBase : realSearchKnowledgeBase,
};
