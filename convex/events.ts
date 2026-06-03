import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAuth, requireRole } from "./_helpers";

// ── Create Event ──
export const createEvent = mutation({
  args: {
    type: v.union(v.literal("university"), v.literal("community")),
    title: v.string(),
    description: v.string(),
    coverImageStorageId: v.optional(v.id("_storage")),
    startDate: v.number(),
    endDate: v.optional(v.number()),
    venue: v.optional(v.string()),
    isVirtual: v.boolean(),
    virtualLink: v.optional(v.string()),
    rsvpDeadline: v.optional(v.number()),
    status: v.union(
      v.literal("draft"),
      v.literal("published")
    ),
  },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);

    // University events: admin only. Community events: verified alumni.
    if (args.type === "university") {
      requireRole(user, ["admin"]);
    }

    let coverImageUrl: string | undefined;
    if (args.coverImageStorageId) {
      coverImageUrl =
        (await ctx.storage.getUrl(args.coverImageStorageId)) ?? undefined;
    }

    return await ctx.db.insert("events", {
      type: args.type,
      title: args.title,
      description: args.description,
      coverImageUrl,
      coverImageStorageId: args.coverImageStorageId,
      hostId: user._id,
      startDate: args.startDate,
      endDate: args.endDate,
      venue: args.venue,
      isVirtual: args.isVirtual,
      virtualLink: args.virtualLink,
      rsvpDeadline: args.rsvpDeadline,
      status: args.status,
      createdAt: Date.now(),
    });
  },
});

// ── Update Event ──
export const updateEvent = mutation({
  args: {
    eventId: v.id("events"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
    venue: v.optional(v.string()),
    isVirtual: v.optional(v.boolean()),
    virtualLink: v.optional(v.string()),
    rsvpDeadline: v.optional(v.number()),
    status: v.optional(
      v.union(
        v.literal("draft"),
        v.literal("published"),
        v.literal("cancelled")
      )
    ),
    coverImageStorageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);
    const event = await ctx.db.get(args.eventId);
    if (!event) throw new Error("Event not found");

    // Only host or admin can edit
    if (event.hostId !== user._id && user.role !== "admin") {
      throw new Error("Not authorized");
    }

    const { eventId, ...updates } = args;
    void eventId;

    if (args.coverImageStorageId) {
      const url = await ctx.storage.getUrl(args.coverImageStorageId);
      (updates as Record<string, unknown>).coverImageUrl = url ?? undefined;
    }

    await ctx.db.patch(args.eventId, updates);
  },
});

// ── RSVP to Event ──
export const rsvpToEvent = mutation({
  args: {
    eventId: v.id("events"),
    status: v.union(
      v.literal("going"),
      v.literal("maybe"),
      v.literal("not_going")
    ),
  },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);

    // Check if RSVP already exists
    const existing = await ctx.db
      .query("rsvps")
      .withIndex("by_event_user", (q) =>
        q.eq("eventId", args.eventId).eq("userId", user._id)
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        status: args.status,
        updatedAt: Date.now(),
      });
      return existing._id;
    }

    return await ctx.db.insert("rsvps", {
      eventId: args.eventId,
      userId: user._id,
      status: args.status,
      updatedAt: Date.now(),
    });
  },
});

// ── List Events ──
export const listEvents = query({
  args: {
    type: v.optional(v.union(v.literal("university"), v.literal("community"))),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    let events;
    if (args.type) {
      events = await ctx.db
        .query("events")
        .withIndex("by_type", (q) =>
          q.eq("type", args.type!).eq("status", "published")
        )
        .collect();
    } else {
      events = await ctx.db
        .query("events")
        .withIndex("by_status", (q) => q.eq("status", "published"))
        .collect();
    }

    // Enrich with RSVP counts and host info
    return Promise.all(
      events.map(async (event) => {
        const rsvps = await ctx.db
          .query("rsvps")
          .withIndex("by_event", (q) => q.eq("eventId", event._id))
          .collect();

        const goingCount = rsvps.filter((r) => r.status === "going").length;
        const maybeCount = rsvps.filter((r) => r.status === "maybe").length;

        const hostProfile = await ctx.db
          .query("profiles")
          .withIndex("by_userId", (q) => q.eq("userId", event.hostId))
          .unique();

        return {
          ...event,
          goingCount,
          maybeCount,
          totalRsvps: rsvps.length,
          hostName: hostProfile?.displayName ?? "Woxsen University",
          hostPhotoUrl: hostProfile?.photoUrl,
        };
      })
    );
  },
});

// ── List All Events (admin) ──
export const listAllEvents = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireAuth(ctx);
    requireRole(user, ["admin"]);
    const events = await ctx.db.query("events").collect();

    return Promise.all(
      events.map(async (event) => {
        const rsvps = await ctx.db
          .query("rsvps")
          .withIndex("by_event", (q) => q.eq("eventId", event._id))
          .collect();
        return {
          ...event,
          goingCount: rsvps.filter((r) => r.status === "going").length,
          totalRsvps: rsvps.length,
        };
      })
    );
  },
});

// ── Get Single Event ──
export const getEvent = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const event = await ctx.db.get(args.eventId);
    if (!event) return null;

    const rsvps = await ctx.db
      .query("rsvps")
      .withIndex("by_event", (q) => q.eq("eventId", event._id))
      .collect();

    const goingCount = rsvps.filter((r) => r.status === "going").length;
    const maybeCount = rsvps.filter((r) => r.status === "maybe").length;

    // Get current user's RSVP
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    let userRsvp = null;
    if (user) {
      userRsvp = await ctx.db
        .query("rsvps")
        .withIndex("by_event_user", (q) =>
          q.eq("eventId", event._id).eq("userId", user._id)
        )
        .unique();
    }

    const hostProfile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", event.hostId))
      .unique();

    // Get going RSVP profiles (for avatar stack)
    const goingRsvps = rsvps
      .filter((r) => r.status === "going")
      .slice(0, 8);
    const goingProfiles = await Promise.all(
      goingRsvps.map(async (r) => {
        const profile = await ctx.db
          .query("profiles")
          .withIndex("by_userId", (q) => q.eq("userId", r.userId))
          .unique();
        return {
          displayName: profile?.displayName ?? "Unknown",
          photoUrl: profile?.photoUrl,
        };
      })
    );

    return {
      ...event,
      goingCount,
      maybeCount,
      totalRsvps: rsvps.length,
      userRsvpStatus: userRsvp?.status ?? null,
      hostName: hostProfile?.displayName ?? "Woxsen University",
      hostPhotoUrl: hostProfile?.photoUrl,
      goingProfiles,
    };
  },
});

// ── Get Event RSVPs ──
export const getEventRsvps = query({
  args: { eventId: v.id("events") },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);
    requireRole(user, ["admin", "ctd_staff"]);

    const rsvps = await ctx.db
      .query("rsvps")
      .withIndex("by_event", (q) => q.eq("eventId", args.eventId))
      .collect();

    return Promise.all(
      rsvps.map(async (r) => {
        const profile = await ctx.db
          .query("profiles")
          .withIndex("by_userId", (q) => q.eq("userId", r.userId))
          .unique();
        return {
          ...r,
          displayName: profile?.displayName ?? "Unknown",
          photoUrl: profile?.photoUrl,
          email: (await ctx.db.get(r.userId))?.email,
        };
      })
    );
  },
});

// ── Count Upcoming Events ──
export const countUpcomingEvents = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return 0;
    const now = Date.now();
    const events = await ctx.db
      .query("events")
      .withIndex("by_status", (q) => q.eq("status", "published"))
      .collect();
    return events.filter((e) => e.startDate > now).length;
  },
});
