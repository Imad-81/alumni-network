import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { getAuthUser, requireAuth, requireRole } from "./_helpers";

const DAY_MS = 24 * 60 * 60 * 1000;
const JOB_POST_LIMIT_PER_DAY = 5;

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
    applyLink: v.string(),
    referralAvailable: v.boolean(),
    referralSlots: v.optional(v.number()),
    expiresAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);
    requireRole(user, ["alumni"]);

    const now = Date.now();
    const recentPosts = (
      await ctx.db
        .query("jobPostings")
        .withIndex("by_alumniId", (q) => q.eq("alumniId", user._id))
        .collect()
    ).filter((job) => job.createdAt >= now - DAY_MS);

    if (recentPosts.length >= JOB_POST_LIMIT_PER_DAY) {
      throw new Error("Daily job posting limit reached");
    }

    const jobId = await ctx.db.insert("jobPostings", {
      alumniId: user._id,
      ...args,
      status: "active",
      isFeatured: false,
      followUp: false,
      updatedAt: now,
      createdAt: now,
    });

    const managementStaff = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "management_staff"))
      .collect();
    const admins = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "admin"))
      .collect();

    for (const recipient of [...managementStaff, ...admins]) {
      await ctx.db.insert("notifications", {
        userId: recipient._id,
        type: "job_new",
        title: "New alumni job posting",
        body: `${args.roleTitle} at ${args.companyName} was submitted for Management review.`,
        linkTo: `/jobs/${jobId}`,
        read: false,
        createdAt: now,
      });
    }

    await ctx.db.insert("notifications", {
      userId: user._id,
      type: "job_new",
      title: "Job posting shared",
      body: `${args.roleTitle} at ${args.companyName} is now visible to the Management team.`,
      linkTo: "/dashboard",
      read: false,
      createdAt: now,
    });

    await ctx.scheduler.runAfter(
      0,
      internal.emails.sendJobPostingConfirmation,
      {
        to: user.email,
        companyName: args.companyName,
        roleTitle: args.roleTitle,
      }
    );

    return jobId;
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
    status: v.optional(
      v.union(
        v.literal("active"),
        v.literal("closed"),
        v.literal("expired")
      )
    ),
  },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);
    const job = await ctx.db.get(args.jobId);
    if (!job) throw new Error("Job posting not found");

    // Poster can edit their own posting; Management/admin can manage board records.
    if (job.alumniId !== user._id && !["management_staff", "admin"].includes(user.role)) {
      throw new Error("Not authorized to edit this posting");
    }

    const { jobId, ...updates } = args;
    void jobId;
    await ctx.db.patch(args.jobId, { ...updates, updatedAt: Date.now() });
  },
});

// ── Close Job Posting ──
export const closeJobPosting = mutation({
  args: { jobId: v.id("jobPostings") },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);
    const job = await ctx.db.get(args.jobId);
    if (!job) throw new Error("Job posting not found");

    if (job.alumniId !== user._id && !["management_staff", "admin"].includes(user.role)) {
      throw new Error("Not authorized to close this posting");
    }

    await ctx.db.patch(args.jobId, { status: "closed", updatedAt: Date.now() });
  },
});

// ── Toggle Featured (Management/admin) ──
export const toggleFeatured = mutation({
  args: { jobId: v.id("jobPostings") },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);
    requireRole(user, ["management_staff", "admin"]);
    const job = await ctx.db.get(args.jobId);
    if (!job) throw new Error("Job posting not found");
    await ctx.db.patch(args.jobId, {
      isFeatured: !job.isFeatured,
      updatedAt: Date.now(),
    });
  },
});

// ── Toggle Follow-up Flag (Management/admin) ──
export const toggleFollowUp = mutation({
  args: { jobId: v.id("jobPostings") },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);
    requireRole(user, ["management_staff", "admin"]);
    const job = await ctx.db.get(args.jobId);
    if (!job) throw new Error("Job posting not found");
    await ctx.db.patch(args.jobId, {
      followUp: !(job.followUp ?? false),
      updatedAt: Date.now(),
    });
  },
});

// ── Expire active postings past expiry date ──
export const archiveExpiredPosts = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await requireAuth(ctx);
    requireRole(user, ["management_staff", "admin"]);
    const now = Date.now();
    const activeJobs = await ctx.db
      .query("jobPostings")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();

    let archived = 0;
    for (const job of activeJobs) {
      if (job.expiresAt && job.expiresAt <= now) {
        await ctx.db.patch(job._id, {
          status: "expired",
          updatedAt: now,
        });
        archived += 1;
      }
    }

    return { archived };
  },
});

// ── List Job Postings (Management/admin only) ──
export const listJobPostings = query({
  args: {
    status: v.optional(
      v.union(
        v.literal("active"),
        v.literal("closed"),
        v.literal("expired")
      )
    ),
    employmentType: v.optional(
      v.union(
        v.literal("full_time"),
        v.literal("internship"),
        v.literal("contract"),
        v.literal("part_time")
      )
    ),
    referralOnly: v.optional(v.boolean()),
    industry: v.optional(v.string()),
    sortBy: v.optional(
      v.union(
        v.literal("createdAt"),
        v.literal("expiresAt"),
        v.literal("companyName")
      )
    ),
  },
  handler: async (ctx, args) => {
    const user = await getAuthUser(ctx);
    if (!user || !["management_staff", "admin"].includes(user.role)) return [];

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

    if (args.employmentType) {
      jobs = jobs.filter((j) => j.employmentType === args.employmentType);
    }

    // Enrich with alumni profile data
    let enriched = await Promise.all(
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
          alumniIndustry: profile?.industry,
        };
      })
    );

    if (args.industry) {
      enriched = enriched.filter((job) => job.alumniIndustry === args.industry);
    }

    enriched.sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      if (args.sortBy === "companyName") {
        return a.companyName.localeCompare(b.companyName);
      }
      if (args.sortBy === "expiresAt") {
        return (a.expiresAt ?? Number.MAX_SAFE_INTEGER) - (b.expiresAt ?? Number.MAX_SAFE_INTEGER);
      }
      return b.createdAt - a.createdAt;
    });

    return enriched;
  },
});

// ── Get Single Job Posting ──
export const getJobPosting = query({
  args: { jobId: v.id("jobPostings") },
  handler: async (ctx, args) => {
    const user = await getAuthUser(ctx);
    if (!user) return null;

    const job = await ctx.db.get(args.jobId);
    if (!job) return null;

    // Alumni can view their own postings; Management/admin can view all
    if (job.alumniId !== user._id && !["management_staff", "admin"].includes(user.role)) {
      return null;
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
    const user = await getAuthUser(ctx);
    if (!user) return [];

    const jobs = await ctx.db
      .query("jobPostings")
      .withIndex("by_alumniId", (q) => q.eq("alumniId", user._id))
      .collect();
    return jobs.sort((a, b) => b.createdAt - a.createdAt);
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

// ── Job Board Activity (admin analytics) ──
export const boardActivity = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireAuth(ctx);
    requireRole(user, ["admin"]);
    const jobs = await ctx.db.query("jobPostings").collect();
    return {
      total: jobs.length,
      active: jobs.filter((job) => job.status === "active").length,
      closed: jobs.filter((job) => job.status === "closed").length,
      expired: jobs.filter((job) => job.status === "expired").length,
      referral: jobs.filter((job) => job.status === "active" && job.referralAvailable).length,
      followUp: jobs.filter((job) => job.followUp).length,
    };
  },
});
