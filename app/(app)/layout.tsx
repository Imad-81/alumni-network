"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Sidebar } from "@/components/layout/Sidebar";
import { BottomNav } from "@/components/layout/BottomNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isAuthenticated } = useConvexAuth();

  // Only run the query once Convex knows we're authenticated
  const currentUser = useQuery(
    api.users.getCurrentUser,
    isAuthenticated ? undefined : "skip"
  );

  // Redirect to onboarding if not complete
  useEffect(() => {
    if (currentUser && !currentUser.onboardingComplete) {
      router.push("/onboarding");
    }
  }, [currentUser, router]);

  // Still loading auth state or waiting for user sync
  if (!isAuthenticated || currentUser === undefined) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  // Authenticated with Clerk, but user record not yet created in Convex
  // (AuthSync in providers will handle creation — just show a loading state)
  if (currentUser === null) {
    return (
      <div className="min-h-screen bg-bg flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
        <p className="text-text-muted text-sm">Setting up your account…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg">
      <Sidebar />

      {/* Main content */}
      <main className="lg:ml-60 min-h-screen pb-20 lg:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">{children}</div>
      </main>

      <BottomNav />
    </div>
  );
}
