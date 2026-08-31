import { sql } from '@/lib/db';
import { AsyncLocalStorage } from 'async_hooks';

// Storage for current user context (set by chat endpoint)
export const userContextStorage = new AsyncLocalStorage<{ userId: string }>();

// Helper to get or create app user linked to auth user
export async function getOrCreateUser(authUserId?: string, email?: string, name?: string) {
  // If no authUserId provided, try to get from context (for tool calls within agent execution)
  if (!authUserId) {
    const context = userContextStorage.getStore();
    if (!context?.userId) {
      // Fallback for backward compatibility during migration
      throw new Error('No user context available');
    }
    // Get user from context
    const users = await sql`SELECT * FROM users WHERE id = ${context.userId}`;
    if (users.length > 0) {
      return users[0];
    }
    throw new Error('User not found in context');
  }

  // Check if app user already exists for this auth user
  const existingUser = await sql`SELECT * FROM users WHERE auth_user_id = ${authUserId}`;
  if (existingUser.length > 0) {
    return existingUser[0];
  }

  // Create new app user linked to auth user
  const newUser = await sql`
    INSERT INTO users (auth_user_id, email, name)
    VALUES (${authUserId}, ${email || null}, ${name || 'Health User'})
    RETURNING *
  `;
  return newUser[0];
}

// Get user by auth_user_id
export async function getUserByAuthId(authUserId: string) {
  const users = await sql`SELECT * FROM users WHERE auth_user_id = ${authUserId}`;
  return users[0] || null;
}
