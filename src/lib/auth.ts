import { betterAuth } from 'better-auth';

// Better Auth with Postgres connection string
export const auth = betterAuth({
  database: {
    provider: 'postgres',
    url: process.env.DATABASE_URL || '',
  },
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
