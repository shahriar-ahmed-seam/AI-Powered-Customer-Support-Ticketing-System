import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Webhook signature verification failed';
    console.error('Webhook error:', message);
    return NextResponse.json({ error: message }, { status: 400 });
  }

  // Import Supabase service client
  const { createSupabaseServiceClient } = await import('@/lib/supabase-server');
  const supabase = await createSupabaseServiceClient();

  try {
    switch (event.type) {
      // ---- SUBSCRIPTION EVENTS ----
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;

        if (session.mode === 'subscription') {
          // Premium subscription activated
          const customerId = session.customer as string;
          const userId = session.metadata?.userId;

          if (userId) {
            await supabase
              .from('profiles')
              .update({ is_premium: true, stripe_customer_id: customerId })
              .eq('id', userId);

            console.log(`✅ Premium activated for user ${userId}`);
          }
        } else if (session.mode === 'payment') {
          // One-time ticket boost
          const ticketId = session.metadata?.ticketId;

          if (ticketId) {
            await supabase
              .from('tickets')
              .update({ is_paid_boost: true, priority: 'urgent' })
              .eq('id', ticketId);

            console.log(`⚡ Ticket ${ticketId} boosted`);
          }
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;
        const isActive = subscription.status === 'active';

        const { data: profile } = await supabase
          .from('profiles')
          .select('id')
          .eq('stripe_customer_id', customerId)
          .single();

        if (profile) {
          await supabase
            .from('profiles')
            .update({ is_premium: isActive })
            .eq('id', profile.id);

          console.log(
            `📋 Subscription updated for customer ${customerId}: ${isActive ? 'active' : 'inactive'}`
          );
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        const { data: profile } = await supabase
          .from('profiles')
          .select('id')
          .eq('stripe_customer_id', customerId)
          .single();

        if (profile) {
          await supabase
            .from('profiles')
            .update({ is_premium: false })
            .eq('id', profile.id);

          console.log(`❌ Subscription cancelled for customer ${customerId}`);
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;

        // Optionally notify the user about payment failure
        console.log(`⚠️ Payment failed for customer ${customerId}`);
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;

        // Ensure premium is active on successful payment
        const { data: profile } = await supabase
          .from('profiles')
          .select('id')
          .eq('stripe_customer_id', customerId)
          .single();

        if (profile) {
          await supabase
            .from('profiles')
            .update({ is_premium: true })
            .eq('id', profile.id);
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
  } catch (err) {
    console.error(`Error processing webhook event ${event.type}:`, err);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
