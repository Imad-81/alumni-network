import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // ── Users ──
  users: defineTable({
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
    createdAt: v.number(),
  })
    .index("by_clerkId", ["clerkId"])
    .index("by_role", ["role"]),

  // ── Profiles ──
  profiles: defineTable({
    userId: v.id("users"),
    displayName: v.string(),
    username: v.string(),
    photoStorageId: v.optional(v.id("_storage")),
    photoUrl: v.optional(v.string()),
    bio: v.optional(v.string()),

    // Academic
    graduationYear: v.number(),
    school: v.string(),
    programme: v.string(),
    specialisation: v.optional(v.string()),
    batch: v.optional(v.string()),
    rollNumber: v.optional(v.string()),

    // Professional
    currentStatus: v.optional(
      v.union(
        v.literal("employed"),
        v.literal("entrepreneur"),
        v.literal("freelance"),
        v.literal("higher_studies"),
        v.literal("not_working")
      )
    ),
    currentCompany: v.optional(v.string()),
    jobTitle: v.optional(v.string()),
    industry: v.optional(v.string()),
    city: v.optional(v.string()),
    country: v.optional(v.string()),
    linkedinUrl: v.optional(v.string()),
    skills: v.array(v.string()),

    // Notification preferences
    notifEvents: v.optional(v.boolean()),
    notifJobs: v.optional(v.boolean()),
    notifGeneral: v.optional(v.boolean()),

    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_username", ["username"])
    .index("by_graduationYear", ["graduationYear"])
    .index("by_school", ["school"])
    .index("by_country", ["country"])
    .index("by_industry", ["industry"]),

  // ── Job Postings ──
  jobPostings: defineTable({
    alumniId: v.id("users"),
    companyName: v.string(),
    roleTitle: v.string(),
    employmentType: v.union(
      v.literal("full_time"),
      v.literal("internship"),
      v.literal("contract"),
      v.literal("part_time")
    ),
    description: v.string(),
    skillsRequired: v.array(v.string()),
    location: v.optional(v.string()),
    isRemote: v.boolean(),
    applyLink: v.optional(v.string()),
    referralAvailable: v.boolean(),
    referralSlots: v.optional(v.number()),
    status: v.union(
      v.literal("active"),
      v.literal("closed"),
      v.literal("expired")
    ),
    expiresAt: v.optional(v.number()),
    isFeatured: v.boolean(),
    followUp: v.optional(v.boolean()),
    updatedAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_alumniId", ["alumniId"])
    .index("by_status", ["status"])
    .index("by_createdAt", ["createdAt"])
    .index("by_referral", ["referralAvailable", "status"]),

  // ── Events ──
  events: defineTable({
    type: v.union(v.literal("university"), v.literal("community")),
    title: v.string(),
    description: v.string(),
    coverImageUrl: v.optional(v.string()),
    coverImageStorageId: v.optional(v.id("_storage")),
    hostId: v.id("users"),
    startDate: v.number(),
    endDate: v.optional(v.number()),
    venue: v.optional(v.string()),
    isVirtual: v.boolean(),
    virtualLink: v.optional(v.string()),
    rsvpDeadline: v.optional(v.number()),
    status: v.union(
      v.literal("draft"),
      v.literal("published"),
      v.literal("cancelled")
    ),
    updatedAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_startDate", ["startDate"])
    .index("by_type", ["type", "status"]),

  // ── RSVPs ──
  rsvps: defineTable({
    eventId: v.id("events"),
    userId: v.id("users"),
    status: v.union(
      v.literal("going"),
      v.literal("maybe"),
      v.literal("not_going")
    ),
    updatedAt: v.number(),
  })
    .index("by_event", ["eventId"])
    .index("by_user", ["userId"])
    .index("by_event_user", ["eventId", "userId"]),

  // ── Notifications ──
  notifications: defineTable({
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
    read: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_read", ["userId", "read"]),

  // ── Onboarding Drafts ──
  onboardingDrafts: defineTable({
    userId: v.id("users"),
    step: v.number(),
    data: v.any(),
    updatedAt: v.number(),
  }).index("by_userId", ["userId"]),
});
