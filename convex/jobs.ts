import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAuth, requireRole } from "./_helpers";

// ── Create Job Posting (alumni) ──
export const createJobPosting = mutation({
  args: {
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
    expiresAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);

    return await ctx.db.insert("jobPostings", {
      alumniId: user._id,
      ...args,
      status: "active",
      isFeatured: false,
      createdAt: Date.now(),
    });
  },
});

// ── Update Job Posting ──
export const updateJobPosting = mutation({
  args: {
    jobId: v.id("jobPostings"),
    companyName: v.optional(v.string()),
    roleTitle: v.optional(v.string()),
    description: v.optional(v.string()),
    skillsRequired: v.optional(v.array(v.string())),
    location: v.optional(v.string()),
    isRemote: v.optional(v.boolean()),
    applyLink: v.optional(v.string()),
    referralAvailable: v.optional(v.boolean()),
    referralSlots: v.optional(v.number()),
    expiresAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);
    const job = await ctx.db.get(args.jobId);
    if (!job) throw new Error("Job posting not found");

    // Only the poster or admin can edit
    if (job.alumniId !== user._id && user.role !== "admin") {
      throw new Error("Not authorized to edit this posting");
    }

    const { jobId, ...updates } = args;
    void jobId;
    await ctx.db.patch(args.jobId, updates);
  },
});

// ── Close Job Posting ──
export const closeJobPosting = mutation({
  args: { jobId: v.id("jobPostings") },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);
    const job = await ctx.db.get(args.jobId);
    if (!job) throw new Error("Job posting not found");

    if (job.alumniId !== user._id && user.role !== "admin") {
      throw new Error("Not authorized to close this posting");
    }

    await ctx.db.patch(args.jobId, { status: "closed" });
  },
});

// ── Toggle Featured (CTD/admin) ──
export const toggleFeatured = mutation({
  args: { jobId: v.id("jobPostings") },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);
    requireRole(user, ["ctd_staff", "admin"]);
    const job = await ctx.db.get(args.jobId);
    if (!job) throw new Error("Job posting not found");
    await ctx.db.patch(args.jobId, { isFeatured: !job.isFeatured });
  },
});

// ── List Job Postings (CTD/admin only) ──
export const listJobPostings = query({
  args: {
    status: v.optional(
      v.union(
        v.literal("active"),
        v.literal("closed"),
        v.literal("expired")
      )
    ),
    referralOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);
    requireRole(user, ["ctd_staff", "admin"]);

    let jobs;
    if (args.status) {
      jobs = await ctx.db
        .query("jobPostings")
        .withIndex("by_status", (q) => q.eq("status", args.status!))
        .collect();
    } else {
      jobs = await ctx.db.query("jobPostings").collect();
    }

    if (args.referralOnly) {
      jobs = jobs.filter((j) => j.referralAvailable);
    }

    // Sort: featured first, then by creation date desc
    jobs.sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      return b.createdAt - a.createdAt;
    });

    // Enrich with alumni profile data
    return Promise.all(
      jobs.map(async (job) => {
        const profile = await ctx.db
          .query("profiles")
          .withIndex("by_userId", (q) => q.eq("userId", job.alumniId))
          .unique();
        return {
          ...job,
          alumniName: profile?.displayName ?? "Unknown",
          alumniUsername: profile?.username,
          alumniPhotoUrl: profile?.photoUrl,
        };
      })
    );
  },
});

// ── Get Single Job Posting ──
export const getJobPosting = query({
  args: { jobId: v.id("jobPostings") },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);
    const job = await ctx.db.get(args.jobId);
    if (!job) return null;

    // Alumni can view their own postings; CTD/admin can view all
    if (job.alumniId !== user._id) {
      requireRole(user, ["ctd_staff", "admin"]);
    }

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", job.alumniId))
      .unique();

    const alumniUser = await ctx.db.get(job.alumniId);

    return {
      ...job,
      alumniName: profile?.displayName ?? "Unknown",
      alumniUsername: profile?.username,
      alumniPhotoUrl: profile?.photoUrl,
      alumniEmail: alumniUser?.email,
      alumniLinkedin: profile?.linkedinUrl,
    };
  },
});

// ── Get My Job Postings (alumni) ──
export const getMyJobPostings = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireAuth(ctx);
    return await ctx.db
      .query("jobPostings")
      .withIndex("by_alumniId", (q) => q.eq("alumniId", user._id))
      .collect();
  },
});

// ── Count Active Job Postings ──
export const countActiveJobs = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return 0;
    const jobs = await ctx.db
      .query("jobPostings")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();
    return jobs.length;
  },
});

// ── Count Referral Postings ──
export const countReferralJobs = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return 0;
    const jobs = await ctx.db
      .query("jobPostings")
      .withIndex("by_referral", (q) =>
        q.eq("referralAvailable", true).eq("status", "active")
      )
      .collect();
    return jobs.length;
  },
});
