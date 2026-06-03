import { QueryCtx, MutationCtx } from "./_generated/server";
import { Doc } from "./_generated/dataModel";

/**
 * Get the current authenticated user from Clerk identity.
 * Throws if not authenticated.
 */
export async function requireAuth(
  ctx: QueryCtx | MutationCtx
): Promise<Doc<"users">> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Not authenticated");
  }

  const user = await ctx.db
    .query("users")
    .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
    .unique();

  if (!user) {
    throw new Error("User not found in database");
  }

  return user;
}

/**
 * Get user optionally (returns null if not authenticated).
 */
export async function getAuthUser(
  ctx: QueryCtx | MutationCtx
): Promise<Doc<"users"> | null> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;

  return await ctx.db
    .query("users")
    .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
    .unique();
}

/**
 * Enforce role requirement. Throws if user's role is not in allowed list.
 */
export function requireRole(
  user: Doc<"users">,
  allowedRoles: Array<"alumni" | "ctd_staff" | "admin">
): void {
  if (!allowedRoles.includes(user.role)) {
    throw new Error(
      `Access denied. Required roles: ${allowedRoles.join(", ")}. Your role: ${user.role}`
    );
  }
}
