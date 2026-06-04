import { v } from "convex/values";
import { MutationCtx, mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";
import { requireAuth, requireRole, requireVerifiedAlumni } from "./_helpers";

const DAY_MS = 24 * 60 * 60 * 1000;
const EVENT_CREATION_LIMIT_PER_DAY = 5;

async function notifyAlumniForUniversityEvent(
  ctx: MutationCtx,
  eventId: Id<"events">,
  title: string
) {
  const alumni = await ctx.db
    .query("users")
    .withIndex("by_role", (q) => q.eq("role", "alumni"))
    .collect();

  for (const user of alumni) {
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .unique();

    if (profile?.notifEvents === false) continue;

    await ctx.db.insert("notifications", {
      userId: user._id,
      type: "event_new",
      title: "New Woxsen event",
      body: title,
      linkTo: `/events/${eventId}`,
      read: false,
      createdAt: Date.now(),
    });
  }
}

async function enforceEventCreationRateLimit(
  ctx: MutationCtx,
  userId: Id<"users">
) {
  const since = Date.now() - DAY_MS;
  const recentEvents = (await ctx.db.query("events").collect()).filter(
    (event) => event.hostId === userId && event.createdAt >= since
  );

  if (recentEvents.length >= EVENT_CREATION_LIMIT_PER_DAY) {
    throw new Error("Daily event creation limit reached");
  }
}

async function scheduleEventReminder(
  ctx: MutationCtx,
  eventId: Id<"events">,
  startDate: number,
  status: "draft" | "published" | "cancelled"
) {
  const reminderTime = startDate - DAY_MS;
  if (status !== "published" || reminderTime <= Date.now()) return;

  await ctx.scheduler.runAt(
    reminderTime,
    internal.notifications.sendEventReminder,
    { eventId }
  );
}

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
    await enforceEventCreationRateLimit(ctx, user._id);

    // University events: admin only. Community events: verified alumni.
    if (args.type === "university") {
      requireRole(user, ["admin"]);
    } else {
      requireVerifiedAlumni(user);
    }

    let coverImageUrl: string | undefined;
    if (args.coverImageStorageId) {
      coverImageUrl =
        (await ctx.storage.getUrl(args.coverImageStorageId)) ?? undefined;
    }

    const eventId = await ctx.db.insert("events", {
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
      updatedAt: Date.now(),
      createdAt: Date.now(),
    });

    if (args.type === "university" && args.status === "published") {
      await notifyAlumniForUniversityEvent(ctx, eventId, args.title);
    }
    await scheduleEventReminder(ctx, eventId, args.startDate, args.status);

    return eventId;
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

    const wasPublished = event.status === "published";
    const { eventId, ...updates } = args;
    void eventId;

    if (args.coverImageStorageId) {
      const url = await ctx.storage.getUrl(args.coverImageStorageId);
      (updates as Record<string, unknown>).coverImageUrl = url ?? undefined;
    }

    await ctx.db.patch(args.eventId, { ...updates, updatedAt: Date.now() });

    if (
      event.type === "university" &&
      !wasPublished &&
      args.status === "published"
    ) {
      await notifyAlumniForUniversityEvent(
        ctx,
        args.eventId,
        args.title ?? event.title
      );
    }

    const nextStatus = args.status ?? event.status;
    const nextStartDate = args.startDate ?? event.startDate;
    await scheduleEventReminder(
      ctx,
      args.eventId,
      nextStartDate,
      nextStatus
    );
  },
});

// ── Set Event Status ──
export const setEventStatus = mutation({
  args: {
    eventId: v.id("events"),
    status: v.union(
      v.literal("draft"),
      v.literal("published"),
      v.literal("cancelled")
    ),
  },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);
    const event = await ctx.db.get(args.eventId);
    if (!event) throw new Error("Event not found");
    if (event.hostId !== user._id && user.role !== "admin") {
      throw new Error("Not authorized");
    }

    await ctx.db.patch(args.eventId, {
      status: args.status,
      updatedAt: Date.now(),
    });

    if (
      event.type === "university" &&
      event.status !== "published" &&
      args.status === "published"
    ) {
      await notifyAlumniForUniversityEvent(ctx, args.eventId, event.title);
    }

    await scheduleEventReminder(
      ctx,
      args.eventId,
      event.startDate,
      args.status
    );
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
    const event = await ctx.db.get(args.eventId);
    if (!event || event.status !== "published") {
      throw new Error("Event not found");
    }
    if (event.rsvpDeadline && event.rsvpDeadline < Date.now()) {
      throw new Error("RSVP deadline has passed");
    }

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
    } else {
      await ctx.db.insert("rsvps", {
        eventId: args.eventId,
        userId: user._id,
        status: args.status,
        updatedAt: Date.now(),
      });
    }

    const goingCount = (
      await ctx.db
        .query("rsvps")
        .withIndex("by_event", (q) => q.eq("eventId", args.eventId))
        .collect()
    ).filter((rsvpRecord) => rsvpRecord.status === "going").length;

    if ([25, 50, 100].includes(goingCount)) {
      const existingMilestones = await ctx.db
        .query("notifications")
        .withIndex("by_user", (q) => q.eq("userId", event.hostId))
        .collect();
      const alreadyNotified = existingMilestones.some(
        (notification) =>
          notification.type === "rsvp_milestone" &&
          notification.linkTo === `/events/${args.eventId}` &&
          notification.body.includes(`${goingCount}`)
      );

      if (!alreadyNotified) {
        await ctx.db.insert("notifications", {
          userId: event.hostId,
          type: "rsvp_milestone",
          title: "RSVP milestone reached",
          body: `${goingCount} alumni are going to ${event.title}.`,
          linkTo: `/events/${args.eventId}`,
          read: false,
          createdAt: Date.now(),
        });
      }
    }

    return { status: args.status, goingCount };
  },
});

// ── List Events ──
export const listEvents = query({
  args: {
    type: v.optional(v.union(v.literal("university"), v.literal("community"))),
    status: v.optional(v.string()),
    dateFrom: v.optional(v.number()),
    dateTo: v.optional(v.number()),
    format: v.optional(v.union(v.literal("in_person"), v.literal("virtual"))),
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

    events = events.filter((event) => {
      if (args.dateFrom && event.startDate < args.dateFrom) return false;
      if (args.dateTo && event.startDate > args.dateTo) return false;
      if (args.format === "virtual" && !event.isVirtual) return false;
      if (args.format === "in_person" && event.isVirtual) return false;
      return true;
    });

    events.sort((a, b) => a.startDate - b.startDate);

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

    const revealTime = event.startDate - 48 * 60 * 60 * 1000;
    const canSeeVirtualLink =
      Boolean(event.virtualLink) &&
      (user?._id === event.hostId ||
        user?.role === "admin" ||
        (userRsvp?.status === "going" && Date.now() >= revealTime));
    const { virtualLink, ...safeEvent } = event;
    void virtualLink;

    return {
      ...safeEvent,
      virtualLink: canSeeVirtualLink ? event.virtualLink : undefined,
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
    requireRole(user, ["admin", "management_staff"]);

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

// ── Event Analytics (admin only) ──
export const rsvpStats = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireAuth(ctx);
    requireRole(user, ["admin"]);
    const events = await ctx.db.query("events").collect();
    const rsvps = await ctx.db.query("rsvps").collect();
    const publishedEvents = events.filter((event) => event.status === "published");
    const going = rsvps.filter((rsvp) => rsvp.status === "going").length;

    return {
      totalEvents: events.length,
      publishedEvents: publishedEvents.length,
      totalRsvps: rsvps.length,
      going,
      averageGoing:
        publishedEvents.length === 0
          ? 0
          : Math.round(going / publishedEvents.length),
    };
  },
});
