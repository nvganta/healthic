import Stripe from 'stripe';

// Check if we're in Next.js build phase
const isBuildPhase = process.env.NEXT_PHASE === 'phase-production-build';

// Allow build to proceed without STRIPE_SECRET_KEY (it will be available at runtime)
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder_for_build';

if (!process.env.STRIPE_SECRET_KEY && !isBuildPhase) {
  throw new Error('Missing STRIPE_SECRET_KEY environment variable');
}

export const stripe = new Stripe(STRIPE_SECRET_KEY, {
  apiVersion: '2026-08-26.dahlia',
  typescript: true,
});

export const PRICE_ID_MONTHLY = process.env.STRIPE_PRICE_ID_MONTHLY || '';

// Helper to check if subscription is active
export function isSubscriptionActive(status: string | null | undefined): boolean {
  return status === 'active' || status === 'trialing';
}

// Helper to check if user has access (active subscription OR dev bypass)
export function hasAccess(subscriptionStatus: string | null | undefined): boolean {
  // Dev bypass for testing
  if (process.env.BYPASS_SUBSCRIPTION_CHECK === 'true') {
    return true;
  }
  
  return isSubscriptionActive(subscriptionStatus);
}
