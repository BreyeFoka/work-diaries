import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
    const path = request.nextUrl.pathname;

    // Public paths that don't require authentication
    const isPublicPath =
        path === "/" ||
        path === "/login" ||
        path === "/signup" ||
        path === "/forgot-password" ||
        path === "/change-password" ||
        path === "/sign-up" ||
        path.startsWith("/api/") ||
        path.startsWith("/_next/") ||
        path.startsWith("/static/") ||
        path === "/favicon.ico";

    const sessionToken =
        request.cookies.get("better-auth.session_token") ||
        request.cookies.get("session_token");

    // Unauthenticated users hitting protected pages go to login,
    // preserving their intended destination via callbackUrl
    if (!sessionToken && !isPublicPath) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("callbackUrl", path);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/((?!api|_next/static|_next/image|favicon.ico).*)",
    ],
};
