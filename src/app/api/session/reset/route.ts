import { NextResponse } from 'next/server';
import { DEMO_SESSION_COOKIE, getDemoCookieOptions } from '@/lib/demo-session';

export async function POST() {
  const freshSessionId = crypto.randomUUID();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(DEMO_SESSION_COOKIE, freshSessionId, getDemoCookieOptions());
  return response;
}
