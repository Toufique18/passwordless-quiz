import { NextResponse, type NextRequest } from "next/server";

/**
 * Protected routes: anything under /dashboard, /quizzes, /leaderboard, /profile.
 * If the qm_access cookie is absent the user is redirected to /login.
 * If the user is already authenticated and visits /login or /register they are
 * redirected to /dashboard.
 */

const PROTECTED_PREFIXES = ["/dashboard", "/quizzes", "/leaderboard", "/profile"];
const AUTH_ROUTES = ["/login", "/register"];

export function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;
    const token = req.cookies.get("qm_access")?.value;

    const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
    const isAuthRoute = AUTH_ROUTES.some((p) => pathname === p || pathname.startsWith(p + "/"));

    // Unauthenticated user trying to access a protected page → /login
    if (isProtected && !token) {
        const loginUrl = req.nextUrl.clone();
        loginUrl.pathname = "/login";
        loginUrl.searchParams.set("next", pathname);
        return NextResponse.redirect(loginUrl);
    }

    // Authenticated user visiting login/register → /dashboard
    if (isAuthRoute && token) {
        const dashboardUrl = req.nextUrl.clone();
        dashboardUrl.pathname = "/dashboard";
        dashboardUrl.searchParams.delete("next");
        return NextResponse.redirect(dashboardUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/dashboard/:path*",
        "/quizzes/:path*",
        "/leaderboard/:path*",
        "/profile/:path*",
        "/login",
        "/register",
    ],
};