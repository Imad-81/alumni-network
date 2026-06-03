import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAuth, requireRole } from "./_helpers";

// ── Create User (called from webhook) ──
export const createUser = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    role: v.union(
      v.literal("alumni"),
      v.literal("ctd_staff"),
      v.literal("admin")
    ),
    verificationStatus: v.union(
      v.literal("unverified"),
      v.literal("email_verified"),
      v.literal("woxsen_verified"),
      v.literal("ctd_verified")
    ),
    onboardingComplete: v.boolean(),
  },
  handler: async (ctx, args) => {
    // Check if user already exists
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (existing) return existing._id;

    return await ctx.db.insert("users", {
      ...args,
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
      v.literal("ctd_staff"),
      v.literal("admin")
    ),
  },
  handler: async (ctx, args) => {
    const currentUser = await requireAuth(ctx);
    requireRole(currentUser, ["admin"]);
    await ctx.db.patch(args.userId, { role: args.role });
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
      v.literal("ctd_verified")
    ),
  },
  handler: async (ctx, args) => {
    const currentUser = await requireAuth(ctx);
    requireRole(currentUser, ["admin"]);
    await ctx.db.patch(args.userId, {
      verificationStatus: args.verificationStatus,
    });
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
        v.literal("ctd_staff"),
        v.literal("admin")
      )
    ),
  },
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return 0;

    const users = await ctx.db.query("users").collect();
    return users.length;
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
