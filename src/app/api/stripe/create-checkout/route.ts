import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { auth } from '@/lib/auth';
import { sql } from '@/lib/db';
import { headers } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    // Get authenticated user
    const session = await auth.api.getSession({ headers: await headers() });
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get or create our app user record
    const appUser = await sql`
      SELECT * FROM users WHERE auth_user_id = ${session.user.id}
    `;

    let stripeCustomerId = appUser[0]?.stripe_customer_id;

    // Create Stripe customer if doesn't exist
    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: session.user.email,
        name: session.user.name || undefined,
        metadata: {
          authUserId: session.user.id,
          appUserId: appUser[0]?.id || '',
        },
      });

      stripeCustomerId = customer.id;

      // Update user with stripe customer ID
      if (appUser[0]) {
        await sql`
          UPDATE users 
          SET stripe_customer_id = ${stripeCustomerId},
              updated_at = NOW()
          WHERE id = ${appUser[0].id}
        `;
      }
    }

    // Get price ID from env or use default
    const priceId = process.env.STRIPE_PRICE_ID_MONTHLY;
    
    if (!priceId) {
      return NextResponse.json(
        { error: 'Stripe price not configured. Please set STRIPE_PRICE_ID_MONTHLY.' },
        { status: 500 }
      );
    }

    // Create Checkout Session
    const origin = request.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    
    const checkoutSession = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${origin}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pricing?canceled=true`,
      subscription_data: {
        metadata: {
          authUserId: session.user.id,
          appUserId: appUser[0]?.id || '',
        },
      },
      metadata: {
        authUserId: session.user.id,
        appUserId: appUser[0]?.id || '',
      },
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    console.error('Stripe checkout error:', error);
    return NextResponse.json(
      { error: 'Failed to create checkout session', details: String(error) },
      { status: 500 }
    );
  }
}
