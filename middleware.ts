import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isAdminRoute = createRouteMatcher(["/admin(.*)"]);
const isCTDRoute = createRouteMatcher(["/jobs", "/jobs/(.*)"]);
const isJobPostRoute = createRouteMatcher(["/jobs/post"]);
const isAuthRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/directory(.*)",
  "/alumni(.*)",
  "/events(.*)",
  "/notifications(.*)",
  "/profile(.*)",
  "/onboarding(.*)",
]);
const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  // Public routes — no auth required
  if (isPublicRoute(req)) {
    return NextResponse.next();
  }

  const { userId, sessionClaims } = await auth();

  // Protected routes require auth
  if (!userId && isAuthRoute(req)) {
    const signInUrl = new URL("/sign-in", req.url);
    signInUrl.searchParams.set("redirect_url", req.url);
    return NextResponse.redirect(signInUrl);
  }

  if (!userId) {
    return NextResponse.next();
  }

  const role = (sessionClaims?.publicMetadata as Record<string, unknown>)
    ?.role as string | undefined;

  // Admin routes — admin only
  if (isAdminRoute(req) && role !== "admin") {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // CTD routes — ctd_staff and admin only (except /jobs/post which is for alumni)
  if (isCTDRoute(req) && !isJobPostRoute(req)) {
    if (!["ctd_staff", "admin"].includes(role ?? "")) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
