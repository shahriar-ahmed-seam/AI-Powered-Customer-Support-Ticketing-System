import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, userId, ticketId } = body as {
      type: 'premium_subscription' | 'ticket_boost';
      userId: string;
      ticketId?: string;
    };

    if (!userId) {
      return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
    }

    // Import Supabase to get/create customer
    const { createSupabaseServiceClient } = await import('@/lib/supabase-server');
    const supabase = await createSupabaseServiceClient();

    const { data: profile } = await supabase
      .from('profiles')
      .select('email, stripe_customer_id')
      .eq('id', userId)
      .single();

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // Get or create Stripe customer
    let stripeCustomerId = profile.stripe_customer_id;
    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: profile.email,
        metadata: { userId },
      });
      stripeCustomerId = customer.id;
      await supabase
        .from('profiles')
        .update({ stripe_customer_id: stripeCustomerId })
        .eq('id', userId);
    }

    // Build checkout session
    const sessionConfig: Stripe.Checkout.SessionCreateParams =
      type === 'premium_subscription'
        ? {
            customer: stripeCustomerId,
            mode: 'subscription',
            line_items: [
              {
                price: process.env.STRIPE_PREMIUM_PRICE_ID!,
                quantity: 1,
              },
            ],
            success_url: `${APP_URL}/pricing?success=true&type=premium&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${APP_URL}/pricing?cancelled=true`,
            metadata: { userId },
            subscription_data: {
              metadata: { userId },
            },
          }
        : {
            customer: stripeCustomerId,
            mode: 'payment',
            line_items: [
              {
                price: process.env.STRIPE_BOOST_PRICE_ID!,
                quantity: 1,
              },
            ],
            success_url: `${APP_URL}/user/ticket/${ticketId}?success=true&type=boost&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${APP_URL}/user/ticket/${ticketId}?cancelled=true`,
            metadata: { userId, ticketId: ticketId ?? '' },
          };

    const session = await stripe.checkout.sessions.create(sessionConfig);

    return NextResponse.json({ sessionId: session.id, url: session.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create checkout session';
    console.error('Checkout error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
