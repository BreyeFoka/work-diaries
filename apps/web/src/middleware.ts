import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
    const path = request.nextUrl.pathname;

    // Define public paths that don't require authentication
    const isPublicPath =
        path === "/" ||
        path === "/login" ||
        path === "/sign-up" ||
        path.startsWith("/api/") ||
        path.startsWith("/_next/") ||
        path.startsWith("/static/") ||
        path === "/favicon.ico";

    // Check for session token
    // better-auth typically uses "better-auth.session_token" or just "session_token"
    // We'll check for both to be safe, or just check if ANY auth cookie exists
    const sessionToken = request.cookies.get("better-auth.session_token") ||
        request.cookies.get("session_token");

    // If the user is authenticated and tries to access public auth pages (login/signup),
    // redirect them to the feed
    if (sessionToken && (path === "/login" || path === "/sign-up")) {
        return NextResponse.redirect(new URL("/feed", request.url));
    }

    // If the user is NOT authenticated and tries to access a protected page,
    // redirect them to the login page
    if (!sessionToken && !isPublicPath) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        "/((?!api|_next/static|_next/image|favicon.ico).*)",
    ],
};
