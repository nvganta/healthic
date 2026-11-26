import { AsyncLocalStorage } from 'node:async_hooks';
import { cookies, headers } from 'next/headers';
import { sql } from '@/lib/db';
import {
  DEMO_SESSION_COOKIE,
  DEMO_SESSION_HEADER,
  demoSessionToUserEmail,
  isValidDemoSessionId,
} from '@/lib/demo-session';

const userEmailStorage = new AsyncLocalStorage<string>();

export function runWithUserContext<T>(userEmail: string, fn: () => Promise<T>): Promise<T> {
  return userEmailStorage.run(userEmail, fn);
}

async function resolveUserEmail(explicitUserId?: string): Promise<string> {
  if (explicitUserId) {
    return explicitUserId;
  }

  const scoped = userEmailStorage.getStore();
  if (scoped) {
    return scoped;
  }

  try {
    const cookieStore = await cookies();
    const cookieSession = cookieStore.get(DEMO_SESSION_COOKIE)?.value;
    if (isValidDemoSessionId(cookieSession)) {
      return demoSessionToUserEmail(cookieSession);
    }

    const headerStore = await headers();
    const headerSession = headerStore.get(DEMO_SESSION_HEADER);
    if (isValidDemoSessionId(headerSession)) {
      return demoSessionToUserEmail(headerSession);
    }
  } catch {
    // Outside a Next.js request scope (e.g., CLI eval scripts)
  }

  return 'default_user';
}

// Helper to get or create the active user (isolated per browser demo session)
export async function getOrCreateUser(userId?: string) {
  const email = await resolveUserEmail(userId);

  const existingUser = await sql`SELECT * FROM users WHERE email = ${email}`;
  if (existingUser.length > 0) {
    return existingUser[0];
  }

  // Race-safe insert when multiple API routes fire in parallel on a visitor's first load
  await sql`
    INSERT INTO users (email, name)
    VALUES (${email}, 'Health User')
    ON CONFLICT (email) DO NOTHING
  `;

  const createdUser = await sql`SELECT * FROM users WHERE email = ${email}`;
  return createdUser[0];
}
