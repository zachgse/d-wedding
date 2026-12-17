import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "session";

export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  const { pathname } = request.nextUrl;
  const target = pathname.startsWith("/admin") ? "/admin/login" : "/login";
  return NextResponse.redirect(new URL(target, request.url));
}

export const config = {
  matcher: ["/feed/:path*", "/drive/:path*", "/admin", "/admin/((?!login).*)"],
};
