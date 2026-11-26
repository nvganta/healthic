import { NextRequest, NextResponse } from 'next/server';
import {
  DEMO_SESSION_COOKIE,
  DEMO_SESSION_HEADER,
  getDemoCookieOptions,
  isValidDemoSessionId,
} from '@/lib/demo-session';

export function proxy(request: NextRequest) {
  const existing = request.cookies.get(DEMO_SESSION_COOKIE)?.value;
  if (isValidDemoSessionId(existing)) {
    return NextResponse.next();
  }

  const sessionId = crypto.randomUUID();
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(DEMO_SESSION_HEADER, sessionId);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
  response.cookies.set(DEMO_SESSION_COOKIE, sessionId, getDemoCookieOptions());
  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
