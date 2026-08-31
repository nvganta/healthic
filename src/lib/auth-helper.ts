import { auth } from '@/lib/auth';
import { sql } from '@/lib/db';
import { getOrCreateUser } from '@/agent/tools/user-helper';
import { headers } from 'next/headers';

export interface AuthenticatedUser {
  authUserId: string;
  appUserId: string;
  email: string;
  name: string | null;
  subscriptionStatus: string | null;
}

/**
 * Get the authenticated user and their app data.
 * Throws an error if not authenticated.
 */
export async function getAuthenticatedUser(): Promise<AuthenticatedUser> {
  const session = await auth.api.getSession({ headers: await headers() });
  
  if (!session?.user) {
    throw new Error('Unauthorized');
  }

  // Get or create app user
  const appUsers = await sql`
    SELECT * FROM users WHERE auth_user_id = ${session.user.id}
  `;

  let appUser = appUsers[0];

  if (!appUser) {
    appUser = await getOrCreateUser(
      session.user.id,
      session.user.email,
      session.user.name || undefined
    );
  }

  return {
    authUserId: session.user.id,
    appUserId: appUser.id,
    email: session.user.email,
    name: session.user.name || null,
    subscriptionStatus: appUser.subscription_status || null,
  };
}

/**
 * Check if the authenticated user has access (active subscription or bypass enabled).
 * Throws an error if no access.
 */
export async function requireAccess(): Promise<AuthenticatedUser> {
  const user = await getAuthenticatedUser();
  
  // Dev bypass for testing
  if (process.env.BYPASS_SUBSCRIPTION_CHECK === 'true') {
    return user;
  }

  // Check if subscription is active
  const hasActiveSubscription = 
    user.subscriptionStatus === 'active' || 
    user.subscriptionStatus === 'trialing';

  if (!hasActiveSubscription) {
    throw new Error('Subscription required');
  }

  return user;
}
