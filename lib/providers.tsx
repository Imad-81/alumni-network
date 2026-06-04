"use client";

import { ReactNode, useEffect, useRef } from "react";
import { ClerkProvider, useAuth } from "@clerk/nextjs";
import { ConvexReactClient, useMutation, useQuery } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { api } from "@/convex/_generated/api";

const convex = new ConvexReactClient(
  process.env.NEXT_PUBLIC_CONVEX_URL as string
);

/**
 * Automatically ensures the currently-authenticated Clerk user has a
 * corresponding row in the Convex `users` table.
 *
 * This is the *primary* sync mechanism — it runs on every authenticated
 * session so that the app works even without Clerk webhooks configured.
 */
function AuthSync() {
  const { isSignedIn } = useAuth();
  const currentUser = useQuery(
    api.users.getCurrentUser,
    isSignedIn ? undefined : "skip"
  );
  const ensureUser = useMutation(api.users.ensureCurrentUser);
  const syncing = useRef(false);

  useEffect(() => {
    // Only sync when:
    //  1. The user is signed in with Clerk
    //  2. The Convex query has resolved (not `undefined`)
    //  3. No user row exists yet (`currentUser === null`)
    //  4. We're not already mid-sync
    if (isSignedIn && currentUser === null && !syncing.current) {
      syncing.current = true;
      ensureUser({})
        .catch((err: unknown) => {
          // Non-fatal — the webhook or a retry will create the user eventually
          console.warn("[AuthSync] failed to ensure user:", err);
        })
        .finally(() => {
          syncing.current = false;
        });
    }
  }, [isSignedIn, currentUser, ensureUser]);

  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ClerkProvider
      afterSignOutUrl="/"
      appearance={{
        variables: {
          colorPrimary: "#E74B5F",
          borderRadius: "12px",
          fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
        },
      }}
    >
      <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
        <AuthSync />
        {children}
      </ConvexProviderWithClerk>
    </ClerkProvider>
  );
}
