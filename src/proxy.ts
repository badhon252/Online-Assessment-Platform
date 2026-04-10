import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const EMPLOYER_ROUTES = ["/employer/dashboard", "/employer/test"];
const CANDIDATE_ROUTES = ["/candidate/dashboard", "/candidate/exam"];
const LOGIN_ROUTES = ["/employer/login", "/candidate/login"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const role = request.cookies.get("auth-role")?.value as
    | "employer"
    | "candidate"
    | undefined;

  const isEmployerRoute = EMPLOYER_ROUTES.some((r) => pathname.startsWith(r));
  const isCandidateRoute = CANDIDATE_ROUTES.some((r) => pathname.startsWith(r));
  const isLoginRoute = LOGIN_ROUTES.some((r) => pathname.startsWith(r));

  // Redirect authenticated users away from login pages
  if (isLoginRoute && role) {
    const dashboard =
      role === "employer" ? "/employer/dashboard" : "/candidate/dashboard";
    return NextResponse.redirect(new URL(dashboard, request.url));
  }

  // Protect employer routes — must be logged in as employer
  if (isEmployerRoute) {
    if (!role) {
      return NextResponse.redirect(new URL("/employer/login", request.url));
    }
    if (role !== "employer") {
      return NextResponse.redirect(
        new URL("/candidate/dashboard", request.url),
      );
    }
  }

  // Protect candidate routes — must be logged in as candidate
  if (isCandidateRoute) {
    if (!role) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    if (role !== "candidate") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  // Only run middleware on routes that need auth checks.
  // Public routes (/, static assets, API) are excluded.
  matcher: [
    "/employer/dashboard/:path*",
    "/employer/test/:path*",
    "/candidate/dashboard/:path*",
    "/candidate/exam/:path*",
    "/employer/login",
    "/candidate/login",
  ],
};
