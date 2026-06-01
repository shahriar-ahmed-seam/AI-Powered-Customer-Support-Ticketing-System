/**
 * billingService.ts
 * Abstraction layer for Stripe payments.
 * Mock mode: simulates checkout, immediately updates profile to premium.
 * Real mode: creates Stripe checkout sessions via Server Actions.
 */

import type { CheckoutSessionResult } from '../types';

const IS_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true';

export type CheckoutType = 'premium_subscription' | 'ticket_boost';

// ============================================================
// MOCK IMPLEMENTATIONS
// ============================================================

async function mockCreateCheckoutSession(
  type: CheckoutType,
  userId: string,
  ticketId?: string
): Promise<CheckoutSessionResult> {
  // Simulate Stripe API latency
  await new Promise((r) => setTimeout(r, 1200));

  const { useMockStore } = await import('../../store/mockStore');

  if (type === 'premium_subscription') {
    // Immediately mark user as premium (mock success)
    useMockStore.getState().setPremium(userId, true);
    return {
      url: `/pricing?mock_success=true&type=premium`,
      success: true,
      mock: true,
    };
  }

  if (type === 'ticket_boost' && ticketId) {
    // Mark ticket as paid boost + urgent
    await useMockStore.getState().updateTicket(ticketId, {
      is_paid_boost: true,
      priority: 'urgent',
    });
    return {
      url: `/user/ticket/${ticketId}?mock_success=true&type=boost`,
      success: true,
      mock: true,
    };
  }

  return { success: false, mock: true };
}

async function mockGetBillingPortalUrl(_userId: string): Promise<string> {
  await new Promise((r) => setTimeout(r, 600));
  return `/pricing?mock_portal=true`;
}

async function mockCancelSubscription(userId: string): Promise<void> {
  await new Promise((r) => setTimeout(r, 800));
  const { useMockStore } = await import('../../store/mockStore');
  useMockStore.getState().setPremium(userId, false);
}

// ============================================================
// REAL IMPLEMENTATIONS (Stripe)
// ============================================================

async function realCreateCheckoutSession(
  type: CheckoutType,
  userId: string,
  ticketId?: string
): Promise<CheckoutSessionResult> {
  const response = await fetch('/api/billing/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, userId, ticketId }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create checkout session');
  }

  const data = await response.json();
  return { sessionId: data.sessionId, url: data.url, success: true, mock: false };
}

async function realGetBillingPortalUrl(userId: string): Promise<string> {
  const response = await fetch('/api/billing/portal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId }),
  });

  if (!response.ok) throw new Error('Failed to get billing portal URL');
  const data = await response.json();
  return data.url;
}

async function realCancelSubscription(userId: string): Promise<void> {
  const response = await fetch('/api/billing/cancel', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId }),
  });

  if (!response.ok) throw new Error('Failed to cancel subscription');
}

// ============================================================
// SERVER ACTIONS (used by both mock and real for checkout)
// ============================================================

// This function is called from the CheckoutButton component
// and delegates to the appropriate implementation
export async function createCheckoutSession(
  type: CheckoutType,
  userId: string,
  ticketId?: string
): Promise<CheckoutSessionResult> {
  if (IS_MOCK) {
    return mockCreateCheckoutSession(type, userId, ticketId);
  }
  return realCreateCheckoutSession(type, userId, ticketId);
}

// ============================================================
// EXPORTED SERVICE (conditional routing)
// ============================================================

export const billingService = {
  createCheckoutSession: IS_MOCK ? mockCreateCheckoutSession : realCreateCheckoutSession,
  getBillingPortalUrl: IS_MOCK ? mockGetBillingPortalUrl : realGetBillingPortalUrl,
  cancelSubscription: IS_MOCK ? mockCancelSubscription : realCancelSubscription,
};
