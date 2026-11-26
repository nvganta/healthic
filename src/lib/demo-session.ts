export const DEMO_SESSION_COOKIE = 'healthic_demo_session';
export const DEMO_SESSION_HEADER = 'x-healthic-demo-session';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidDemoSessionId(value: string | null | undefined): value is string {
  return typeof value === 'string' && UUID_PATTERN.test(value);
}

export function demoSessionToUserEmail(sessionId: string): string {
  return `demo_${sessionId.toLowerCase()}@demo.healthic.local`;
}

export function getDemoCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  };
}
