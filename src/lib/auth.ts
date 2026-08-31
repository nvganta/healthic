import { betterAuth } from 'better-auth';
import { neonAdapter } from 'better-auth/adapters/neon';
import { neon } from '@neondatabase/serverless';

// Create SQL client for Better Auth
const sql = neon(process.env.DATABASE_URL || '');

export const auth = betterAuth({
  database: neonAdapter(sql),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // Simplified for MVP - can enable later
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 24 hours
  },
  trustedOrigins: [
    'http://localhost:3000',
    'https://healthic.vercel.app',
    process.env.NEXT_PUBLIC_APP_URL || '',
  ].filter(Boolean),
});

export type Session = typeof auth.$Infer.Session.session;
export type User = typeof auth.$Infer.Session.user;
