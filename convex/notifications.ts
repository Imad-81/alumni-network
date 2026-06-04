import { v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { getAuthUser, requireAuth, requireRole } from "./_helpers";

const DAY_MS = 24 * 60 * 60 * 1000;

// ── Create Notification ──
export const createNotification = internalMutation({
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

// ── Scheduled Event Reminder (going RSVPs, 24h before) ──
export const sendEventReminder = internalMutation({
  args: {
    eventId: v.id("events"),
  },
  handler: async (ctx, args) => {
    const event = await ctx.db.get(args.eventId);
    const now = Date.now();

    if (!event || event.status !== "published" || event.startDate <= now) {
      return { sent: 0 };
    }

    if (event.startDate - now > DAY_MS + 5 * 60 * 1000) {
      return { sent: 0 };
    }

    const goingRsvps = (
      await ctx.db
        .query("rsvps")
        .withIndex("by_event", (q) => q.eq("eventId", args.eventId))
        .collect()
    ).filter((rsvp) => rsvp.status === "going");

    let sent = 0;
    const linkTo = `/events/${args.eventId}`;
    for (const rsvp of goingRsvps) {
      const profile = await ctx.db
        .query("profiles")
        .withIndex("by_userId", (q) => q.eq("userId", rsvp.userId))
        .unique();
      if (profile?.notifEvents === false) continue;

      const existing = await ctx.db
        .query("notifications")
        .withIndex("by_user", (q) => q.eq("userId", rsvp.userId))
        .collect();
      const alreadySent = existing.some(
        (notification) =>
          notification.type === "event_reminder" &&
          notification.linkTo === linkTo
      );
      if (alreadySent) continue;

      await ctx.db.insert("notifications", {
        userId: rsvp.userId,
        type: "event_reminder",
        title: "Event reminder",
        body: `${event.title} starts in about 24 hours.`,
        linkTo,
        read: false,
        createdAt: now,
      });
      sent += 1;
    }

    return { sent };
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
        v.literal("management_staff"),
        v.literal("admin")
      )
    ),
    school: v.optional(v.string()),
    graduationYear: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const currentUser = await requireAuth(ctx);
    requireRole(currentUser, ["admin"]);

    let users;
    if (args.targetRole) {
      users = await ctx.db
        .query("users")
        .withIndex("by_role", (q) => q.eq("role", args.targetRole!))
        .collect();
    } else {
      users = await ctx.db.query("users").collect();
    }

    if (args.school || args.graduationYear) {
      const filtered = [];
      for (const user of users) {
        const profile = await ctx.db
          .query("profiles")
          .withIndex("by_userId", (q) => q.eq("userId", user._id))
          .unique();
        if (!profile) continue;
        if (args.school && profile.school !== args.school) continue;
        if (
          args.graduationYear &&
          profile.graduationYear !== args.graduationYear
        ) {
          continue;
        }
        filtered.push(user);
      }
      users = filtered;
    }

    const { targetRole, school, graduationYear, ...notifData } = args;
    void targetRole;
    void school;
    void graduationYear;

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

// ── Email Recipients for Broadcasts (admin only) ──
export const listEmailRecipients = query({
  args: {
    targetRole: v.optional(
      v.union(
        v.literal("alumni"),
        v.literal("management_staff"),
        v.literal("admin")
      )
    ),
    school: v.optional(v.string()),
    graduationYear: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const currentUser = await requireAuth(ctx);
    requireRole(currentUser, ["admin"]);

    let users;
    if (args.targetRole) {
      users = await ctx.db
        .query("users")
        .withIndex("by_role", (q) => q.eq("role", args.targetRole!))
        .collect();
    } else {
      users = await ctx.db.query("users").collect();
    }

    const recipients = [];
    for (const user of users) {
      if (args.school || args.graduationYear) {
        const profile = await ctx.db
          .query("profiles")
          .withIndex("by_userId", (q) => q.eq("userId", user._id))
          .unique();
        if (!profile) continue;
        if (args.school && profile.school !== args.school) continue;
        if (
          args.graduationYear &&
          profile.graduationYear !== args.graduationYear
        ) {
          continue;
        }
      }
      recipients.push(user.email);
    }

    return recipients;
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
    const user = await getAuthUser(ctx);
    if (!user) return [];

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
