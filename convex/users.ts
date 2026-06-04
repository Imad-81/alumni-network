import { v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { requireAuth, requireRole } from "./_helpers";

type UserRole = "alumni" | "management_staff" | "admin";
type VerificationStatus =
  | "unverified"
  | "email_verified"
  | "woxsen_verified"
  | "management_verified";

function getSyncedVerificationStatus(
  role: UserRole,
  incomingStatus: VerificationStatus,
  existingStatus?: VerificationStatus
): VerificationStatus {
  if (role === "management_staff") return "management_verified";
  if (!existingStatus) return incomingStatus;
  if (existingStatus === "woxsen_verified") return existingStatus;
  if (existingStatus === "management_verified") return incomingStatus;
  if (
    existingStatus === "unverified" &&
    incomingStatus === "email_verified"
  ) {
    return incomingStatus;
  }
  return existingStatus;
}

// ── Ensure Current User (fallback for webhook timing/setup) ──
export const ensureCurrentUser = mutation({
  args: {
    email: v.optional(v.string()),
    emailVerified: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Not authenticated");
    }

    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    const email = identity.email ?? args.email;
    if (!email) {
      throw new Error("Authenticated Clerk session is missing an email");
    }

    const verificationStatus: VerificationStatus =
      identity.emailVerified || args.emailVerified
        ? "email_verified"
        : "unverified";

    if (existing) {
      const patch: {
        email?: string;
        verificationStatus?: VerificationStatus;
      } = {};

      if (existing.email !== email) {
        patch.email = email;
      }
      if (
        existing.verificationStatus === "unverified" &&
        verificationStatus === "email_verified"
      ) {
        patch.verificationStatus = "email_verified";
      }

      if (Object.keys(patch).length > 0) {
        await ctx.db.patch(existing._id, patch);
        return await ctx.db.get(existing._id);
      }

      return existing;
    }

    const userId = await ctx.db.insert("users", {
      clerkId: identity.subject,
      email,
      role: "alumni",
      verificationStatus,
      onboardingComplete: false,
      createdAt: Date.now(),
    });

    return await ctx.db.get(userId);
  },
});

// ── Sync User (called from Clerk webhook) ──
export const syncUserFromClerk = internalMutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    role: v.union(
      v.literal("alumni"),
      v.literal("management_staff"),
      v.literal("admin")
    ),
    verificationStatus: v.union(
      v.literal("unverified"),
      v.literal("email_verified"),
      v.literal("woxsen_verified"),
      v.literal("management_verified")
    ),
    onboardingComplete: v.boolean(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (existing) {
      const verificationStatus = getSyncedVerificationStatus(
        args.role,
        args.verificationStatus,
        existing.verificationStatus
      );
      const patch: {
        email: string;
        role: UserRole;
        verificationStatus: VerificationStatus;
      } = {
        email: args.email,
        role: args.role,
        verificationStatus,
      };

      await ctx.db.patch(existing._id, patch);
      return existing._id;
    }

    return await ctx.db.insert("users", {
      ...args,
      verificationStatus: getSyncedVerificationStatus(
        args.role,
        args.verificationStatus
      ),
      createdAt: Date.now(),
    });
  },
});

// ── Update User Role (admin only) ──
export const updateRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(
      v.literal("alumni"),
      v.literal("management_staff"),
      v.literal("admin")
    ),
  },
  handler: async (ctx, args) => {
    const currentUser = await requireAuth(ctx);
    requireRole(currentUser, ["admin"]);

    const patch: {
      role: UserRole;
      verificationStatus?: VerificationStatus;
    } = { role: args.role };

    if (args.role === "management_staff") {
      patch.verificationStatus = "management_verified";
    } else {
      const targetUser = await ctx.db.get(args.userId);
      if (targetUser?.verificationStatus === "management_verified") {
        patch.verificationStatus = "email_verified";
      }
    }

    await ctx.db.patch(args.userId, patch);

    if (args.role === "management_staff") {
      await ctx.db.insert("notifications", {
        userId: args.userId,
        type: "badge_granted",
        title: "Management access granted",
        body: "Your account now has Management staff access.",
        linkTo: "/dashboard",
        read: false,
        createdAt: Date.now(),
      });
    }
  },
});

// ── Update Verification Status (admin only) ──
export const updateVerificationStatus = mutation({
  args: {
    userId: v.id("users"),
    verificationStatus: v.union(
      v.literal("unverified"),
      v.literal("email_verified"),
      v.literal("woxsen_verified"),
      v.literal("management_verified")
    ),
  },
  handler: async (ctx, args) => {
    const currentUser = await requireAuth(ctx);
    requireRole(currentUser, ["admin"]);
    await ctx.db.patch(args.userId, {
      verificationStatus: args.verificationStatus,
    });

    if (
      args.verificationStatus === "woxsen_verified" ||
      args.verificationStatus === "management_verified"
    ) {
      await ctx.db.insert("notifications", {
        userId: args.userId,
        type: "badge_granted",
        title:
          args.verificationStatus === "woxsen_verified"
            ? "Woxsen Verified badge granted"
            : "Management Verified badge granted",
        body:
          args.verificationStatus === "woxsen_verified"
            ? "Your profile has been verified against university records."
            : "Your Management staff status has been verified.",
        linkTo: "/dashboard",
        read: false,
        createdAt: Date.now(),
      });
    }
  },
});

// ── Mark Onboarding Complete ──
export const completeOnboarding = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await requireAuth(ctx);
    await ctx.db.patch(user._id, { onboardingComplete: true });
  },
});

// ── Get Current User ──
export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    return await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
  },
});

// ── Get User by Clerk ID ──
export const getUserByClerkId = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
      .unique();
  },
});

// ── Get User by ID ──
export const getUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId);
  },
});

// ── List All Users (admin only) ──
export const listUsers = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireAuth(ctx);
    requireRole(user, ["admin"]);
    return await ctx.db.query("users").collect();
  },
});

// ── Count Users by Role ──
export const countByRole = query({
  args: {
    role: v.optional(
      v.union(
        v.literal("alumni"),
        v.literal("management_staff"),
        v.literal("admin")
      )
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return 0;

    if (args.role) {
      const users = await ctx.db
        .query("users")
        .withIndex("by_role", (q) => q.eq("role", args.role!))
        .collect();
      return users.length;
    }

    return (await ctx.db.query("users").collect()).length;
  },
});

// ── Count New Users (last N days) ──
export const countNewUsers = query({
  args: { days: v.number() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return 0;

    const since = Date.now() - args.days * 24 * 60 * 60 * 1000;
    const users = await ctx.db.query("users").collect();
    return users.filter((u) => u.createdAt >= since).length;
  },
});

// ── Registration Trend (admin only) ──
export const registrationTrend = query({
  args: { months: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const currentUser = await requireAuth(ctx);
    requireRole(currentUser, ["admin"]);

    const months = args.months ?? 6;
    const now = new Date();
    const buckets = Array.from({ length: months }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (months - 1 - index), 1);
      return {
        key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
        label: date.toLocaleString("en", { month: "short", year: "numeric" }),
        count: 0,
      };
    });

    const users = await ctx.db.query("users").collect();
    for (const user of users) {
      const created = new Date(user.createdAt);
      const key = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, "0")}`;
      const bucket = buckets.find((b) => b.key === key);
      if (bucket) bucket.count += 1;
    }

    return buckets;
  },
});
