import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAuth } from "./_helpers";

// ── Create Notification ──
export const createNotification = mutation({
  args: {
    userId: v.id("users"),
    type: v.union(
      v.literal("event_new"),
      v.literal("event_reminder"),
      v.literal("job_new"),
      v.literal("badge_granted"),
      v.literal("rsvp_milestone")
    ),
    title: v.string(),
    body: v.string(),
    linkTo: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("notifications", {
      ...args,
      read: false,
      createdAt: Date.now(),
    });
  },
});

// ── Broadcast Notification (to all alumni or filtered) ──
export const broadcastNotification = mutation({
  args: {
    type: v.union(
      v.literal("event_new"),
      v.literal("event_reminder"),
      v.literal("job_new"),
      v.literal("badge_granted"),
      v.literal("rsvp_milestone")
    ),
    title: v.string(),
    body: v.string(),
    linkTo: v.optional(v.string()),
    targetRole: v.optional(
      v.union(
        v.literal("alumni"),
        v.literal("ctd_staff"),
        v.literal("admin")
      )
    ),
  },
  handler: async (ctx, args) => {
    const currentUser = await requireAuth(ctx);
    if (currentUser.role !== "admin") {
      throw new Error("Only admins can broadcast notifications");
    }

    let users;
    if (args.targetRole) {
      users = await ctx.db
        .query("users")
        .withIndex("by_role", (q) => q.eq("role", args.targetRole!))
        .collect();
    } else {
      users = await ctx.db.query("users").collect();
    }

    const { targetRole, ...notifData } = args;
    void targetRole;

    for (const user of users) {
      await ctx.db.insert("notifications", {
        userId: user._id,
        ...notifData,
        read: false,
        createdAt: Date.now(),
      });
    }

    return { sent: users.length };
  },
});

// ── Mark Notification as Read ──
export const markRead = mutation({
  args: { notificationId: v.id("notifications") },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);
    const notif = await ctx.db.get(args.notificationId);
    if (!notif || notif.userId !== user._id) {
      throw new Error("Notification not found");
    }
    await ctx.db.patch(args.notificationId, { read: true });
  },
});

// ── Mark All as Read ──
export const markAllRead = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await requireAuth(ctx);
    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_user_read", (q) =>
        q.eq("userId", user._id).eq("read", false)
      )
      .collect();

    for (const notif of unread) {
      await ctx.db.patch(notif._id, { read: true });
    }

    return { marked: unread.length };
  },
});

// ── List Notifications (current user) ──
export const listNotifications = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireAuth(ctx);
    const notifications = await ctx.db
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    // Sort newest first
    return notifications.sort((a, b) => b.createdAt - a.createdAt);
  },
});

// ── Get Unread Count ──
export const getUnreadCount = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return 0;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return 0;

    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_user_read", (q) =>
        q.eq("userId", user._id).eq("read", false)
      )
      .collect();

    return unread.length;
  },
});
