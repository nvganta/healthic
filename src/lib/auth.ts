import { betterAuth } from 'better-auth';

// Lazy initialization to avoid database connection during build
let authInstance: any = null;

function getAuth() {
  if (!authInstance) {
    authInstance = betterAuth({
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
  }
  return authInstance;
}

// Export a proxy that lazily initializes auth
export const auth = new Proxy({} as any, {
  get(target, prop) {
    return getAuth()[prop];
  },
});

export type Session = any;
export type User = any;
