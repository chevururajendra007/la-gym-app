import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(request: NextRequest) {
  const token = request.cookies.get("lagym_session")?.value;
  const secret = process.env.SESSION_SECRET;
  const key = new TextEncoder().encode(secret && secret.length >= 16 ? secret : "dev-lagym-session-secret");
  let role: string | null = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, key);
      role = typeof payload.role === "string" ? payload.role : null;
    } catch {
      role = null;
    }
  }
  if (!role) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  if (request.nextUrl.pathname.startsWith("/admin") && role !== "ADMIN" && role !== "GYM_ADMIN" && role !== "SUPER_ADMIN") {
    const url = request.nextUrl.clone();
    url.pathname = role === "TRAINER" ? "/trainer" : "/app";
    return NextResponse.redirect(url);
  }

  if (request.nextUrl.pathname.startsWith("/trainer") && role !== "TRAINER" && role !== "ADMIN" && role !== "GYM_ADMIN" && role !== "SUPER_ADMIN") {
    const url = request.nextUrl.clone();
    url.pathname = "/app";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/app/:path*", "/admin/:path*", "/trainer/:path*"] };
