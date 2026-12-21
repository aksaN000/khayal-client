import { type NextRequest, NextResponse } from "next/server";

// A layout cannot see the address it renders for, so the dashboard's login redirect would always send people
// back to the dashboard home. The address travels in a request header instead, and sign-in returns them to it.
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set("x-khayal-path", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ["/dashboard/:path*"] };
