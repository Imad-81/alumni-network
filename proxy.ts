import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isAdminRoute = createRouteMatcher(["/admin(.*)"]);
const isManagementBoardRoute = createRouteMatcher(["/jobs", "/jobs/(.*)"]);
const isJobPostRoute = createRouteMatcher(["/jobs/post"]);
const isAdminEventRoute = createRouteMatcher(["/events/new"]);
const isCommunityEventRoute = createRouteMatcher(["/community/events/new"]);
const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/directory(.*)",
  "/alumni(.*)",
  "/events(.*)",
  "/community(.*)",
  "/notifications(.*)",
  "/profile(.*)",
  "/onboarding(.*)",
  "/jobs(.*)",
  "/admin(.*)",
]);
const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
]);

export const proxy = clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) {
    return NextResponse.next();
  }

  const { userId, sessionClaims } = await auth();

  if (isProtectedRoute(req) && !userId) {
    const signInUrl = new URL("/sign-in", req.url);
    signInUrl.searchParams.set("redirect_url", req.url);
    return NextResponse.redirect(signInUrl);
  }

  if (!userId) {
    return NextResponse.next();
  }

  const role = (sessionClaims?.publicMetadata as Record<string, unknown>)
    ?.role as string | undefined;

  if (isAdminRoute(req) && role !== "admin") {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (isAdminEventRoute(req) && role !== "admin") {
    return NextResponse.redirect(new URL("/events", req.url));
  }

  if (isCommunityEventRoute(req) && role !== "alumni") {
    return NextResponse.redirect(new URL("/events", req.url));
  }

  if (isManagementBoardRoute(req) && !isJobPostRoute(req)) {
    if (!["management_staff", "admin"].includes(role ?? "")) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
