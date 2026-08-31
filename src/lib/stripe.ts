import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing STRIPE_SECRET_KEY environment variable');
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia',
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
