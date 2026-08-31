import { sql } from '@/lib/db';

// Helper to get or create app user linked to auth user
export async function getOrCreateUser(authUserId: string, email?: string, name?: string) {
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
