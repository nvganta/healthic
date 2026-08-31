import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { sql } from '@/lib/db';
import Stripe from 'stripe';

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('stripe-signature');

    if (!signature) {
      return NextResponse.json({ error: 'No signature' }, { status: 400 });
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(session);
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpdate(subscription);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionDeleted(subscription);
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        const subscriptionId = (invoice as any).subscription;
        if (subscriptionId && typeof subscriptionId === 'string') {
          // Refresh subscription status
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          await handleSubscriptionUpdate(subscription);
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const subscriptionId = (invoice as any).subscription;
        if (subscriptionId && typeof subscriptionId === 'string') {
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          await handleSubscriptionUpdate(subscription);
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed', details: String(error) },
      { status: 500 }
    );
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const authUserId = session.metadata?.authUserId;
  const customerId = session.customer as string;
  const subscriptionId = session.subscription as string;

  if (!authUserId) {
    console.error('No authUserId in checkout session metadata');
    return;
  }

  // Update user with subscription info
  await sql`
    UPDATE users
    SET stripe_customer_id = ${customerId},
        stripe_subscription_id = ${subscriptionId},
        subscription_status = 'active',
        subscription_plan = 'monthly',
        updated_at = NOW()
    WHERE auth_user_id = ${authUserId}
  `;

  console.log(`Checkout completed for user ${authUserId}`);
}

async function handleSubscriptionUpdate(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;
  const subscriptionId = subscription.id;
  const status = subscription.status;
  const currentPeriodEnd = new Date((subscription as any).current_period_end * 1000);

  // Find user by Stripe customer ID
  const users = await sql`
    SELECT id FROM users WHERE stripe_customer_id = ${customerId}
  `;

  if (users.length === 0) {
    console.error(`No user found for customer ${customerId}`);
    return;
  }

  const userId = users[0].id;

  // Update subscription status
  await sql`
    UPDATE users
    SET stripe_subscription_id = ${subscriptionId},
        subscription_status = ${status},
        subscription_current_period_end = ${currentPeriodEnd.toISOString()},
        updated_at = NOW()
    WHERE id = ${userId}
  `;

  console.log(`Updated subscription for user ${userId}: ${status}`);
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;

  // Find user by Stripe customer ID
  const users = await sql`
    SELECT id FROM users WHERE stripe_customer_id = ${customerId}
  `;

  if (users.length === 0) {
    console.error(`No user found for customer ${customerId}`);
    return;
  }

  const userId = users[0].id;

  // Mark subscription as canceled
  await sql`
    UPDATE users
    SET subscription_status = 'canceled',
        updated_at = NOW()
    WHERE id = ${userId}
  `;

  console.log(`Subscription canceled for user ${userId}`);
}
