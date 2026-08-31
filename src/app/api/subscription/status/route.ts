import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { sql } from '@/lib/db';
import { hasAccess } from '@/lib/stripe';
import { headers } from 'next/headers';

export async function GET() {
  try {
    // Check authentication
    const session = await auth.api.getSession({ headers: await headers() });
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's subscription status
    const users = await sql`
      SELECT 
        subscription_status,
        subscription_plan,
        subscription_current_period_end,
        stripe_customer_id
      FROM users 
      WHERE auth_user_id = ${session.user.id}
    `;

    const user = users[0];

    if (!user) {
      // User hasn't been created yet (no subscription)
      return NextResponse.json({
        hasAccess: hasAccess(null),
        status: 'none',
        plan: null,
        currentPeriodEnd: null,
      });
    }

    return NextResponse.json({
      hasAccess: hasAccess(user.subscription_status),
      status: user.subscription_status || 'none',
      plan: user.subscription_plan || null,
      currentPeriodEnd: user.subscription_current_period_end || null,
      hasStripeCustomer: !!user.stripe_customer_id,
    });
  } catch (error) {
    console.error('Subscription status error:', error);
    return NextResponse.json(
      { error: 'Failed to get subscription status', details: String(error) },
      { status: 500 }
    );
  }
}
