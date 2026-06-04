import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUser, requireAuth, requireRole } from "./_helpers";

// ── Create Profile (during onboarding) ──
export const createProfile = mutation({
  args: {
    displayName: v.string(),
    username: v.string(),
    graduationYear: v.number(),
    school: v.string(),
    programme: v.string(),
    specialisation: v.optional(v.string()),
    batch: v.optional(v.string()),
    rollNumber: v.optional(v.string()),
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
    bio: v.optional(v.string()),
    skills: v.optional(v.array(v.string())),
    photoStorageId: v.optional(v.id("_storage")),
    notifEvents: v.optional(v.boolean()),
    notifJobs: v.optional(v.boolean()),
    notifGeneral: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);

    const existingProfile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .unique();

    if (existingProfile) {
      throw new Error("Profile already exists");
    }

    // Check username uniqueness
    const existingUsername = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();

    if (existingUsername) {
      throw new Error("Username already taken");
    }

    // Generate photo URL if storage ID provided
    let photoUrl: string | undefined;
    if (args.photoStorageId) {
      photoUrl = (await ctx.storage.getUrl(args.photoStorageId)) ?? undefined;
    }

    const profileId = await ctx.db.insert("profiles", {
      userId: user._id,
      displayName: args.displayName,
      username: args.username,
      photoStorageId: args.photoStorageId,
      photoUrl,
      bio: args.bio,
      graduationYear: args.graduationYear,
      school: args.school,
      programme: args.programme,
      specialisation: args.specialisation,
      batch: args.batch,
      rollNumber: args.rollNumber,
      currentStatus: args.currentStatus,
      currentCompany: args.currentCompany,
      jobTitle: args.jobTitle,
      industry: args.industry,
      city: args.city,
      country: args.country,
      linkedinUrl: args.linkedinUrl,
      skills: args.skills ?? [],
      notifEvents: args.notifEvents ?? true,
      notifJobs: args.notifJobs ?? false,
      notifGeneral: args.notifGeneral ?? true,
      updatedAt: Date.now(),
    });

    // Mark onboarding complete
    await ctx.db.patch(user._id, { onboardingComplete: true });

    const draft = await ctx.db
      .query("onboardingDrafts")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .unique();
    if (draft) {
      await ctx.db.delete(draft._id);
    }

    return profileId;
  },
});

// ── Update Profile ──
export const updateProfile = mutation({
  args: {
    displayName: v.optional(v.string()),
    bio: v.optional(v.string()),
    photoStorageId: v.optional(v.id("_storage")),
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
    skills: v.optional(v.array(v.string())),
    specialisation: v.optional(v.string()),
    batch: v.optional(v.string()),
    graduationYear: v.optional(v.number()),
    school: v.optional(v.string()),
    programme: v.optional(v.string()),
    rollNumber: v.optional(v.string()),
    notifEvents: v.optional(v.boolean()),
    notifJobs: v.optional(v.boolean()),
    notifGeneral: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .unique();

    if (!profile) throw new Error("Profile not found");

    // Build update object, only including provided fields
    const updates: Record<string, unknown> = { updatedAt: Date.now() };

    if (args.displayName !== undefined) updates.displayName = args.displayName;
    if (args.bio !== undefined) updates.bio = args.bio;
    if (args.currentStatus !== undefined) updates.currentStatus = args.currentStatus;
    if (args.currentCompany !== undefined) updates.currentCompany = args.currentCompany;
    if (args.jobTitle !== undefined) updates.jobTitle = args.jobTitle;
    if (args.industry !== undefined) updates.industry = args.industry;
    if (args.city !== undefined) updates.city = args.city;
    if (args.country !== undefined) updates.country = args.country;
    if (args.linkedinUrl !== undefined) updates.linkedinUrl = args.linkedinUrl;
    if (args.skills !== undefined) updates.skills = args.skills;
    if (args.specialisation !== undefined) updates.specialisation = args.specialisation;
    if (args.batch !== undefined) updates.batch = args.batch;
    if (args.graduationYear !== undefined) updates.graduationYear = args.graduationYear;
    if (args.school !== undefined) updates.school = args.school;
    if (args.programme !== undefined) updates.programme = args.programme;
    if (args.rollNumber !== undefined) updates.rollNumber = args.rollNumber;
    if (args.notifEvents !== undefined) updates.notifEvents = args.notifEvents;
    if (args.notifJobs !== undefined) updates.notifJobs = args.notifJobs;
    if (args.notifGeneral !== undefined) updates.notifGeneral = args.notifGeneral;

    if (args.photoStorageId !== undefined) {
      updates.photoStorageId = args.photoStorageId;
      updates.photoUrl =
        (await ctx.storage.getUrl(args.photoStorageId)) ?? undefined;
    }

    await ctx.db.patch(profile._id, updates);
  },
});

// ── Get Profile by User ID ──
export const getProfileByUserId = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .unique();
  },
});

// ── Get Current User's Profile ──
export const getMyProfile = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return null;

    return await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .unique();
  },
});

// ── Get Profile by Username ──
export const getProfileByUsername = query({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    const currentUser = await getAuthUser(ctx);
    if (!currentUser) return null;

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();

    if (!profile) return null;

    // Strip rollNumber from response (privacy)
    const { rollNumber, ...publicProfile } = profile;
    void rollNumber;

    // Get user data for verification badge
    const user = await ctx.db.get(profile.userId);
    const activeReferral = await ctx.db
      .query("jobPostings")
      .withIndex("by_alumniId", (q) => q.eq("alumniId", profile.userId))
      .collect();
    const canSeeEmail =
      currentUser.role === "alumni" ||
      currentUser.role === "admin" ||
      currentUser._id === profile.userId;

    return {
      ...publicProfile,
      verificationStatus: user?.verificationStatus,
      role: user?.role,
      contactEmail: canSeeEmail ? user?.email : undefined,
      hasOpenReferral: activeReferral.some(
        (job) => job.status === "active" && job.referralAvailable
      ),
    };
  },
});

// ── List Profiles (for directory) ──
export const listProfiles = query({
  args: {
    searchTerm: v.optional(v.string()),
    school: v.optional(v.string()),
    schools: v.optional(v.array(v.string())),
    programmes: v.optional(v.array(v.string())),
    graduationYear: v.optional(v.number()),
    graduationYearMin: v.optional(v.number()),
    graduationYearMax: v.optional(v.number()),
    industry: v.optional(v.string()),
    industries: v.optional(v.array(v.string())),
    country: v.optional(v.string()),
    countries: v.optional(v.array(v.string())),
    verifiedOnly: v.optional(v.boolean()),
    referralOnly: v.optional(v.boolean()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const profilesQuery = ctx.db.query("profiles");

    let profiles;
    if (args.school) {
      profiles = await profilesQuery
        .withIndex("by_school", (q) => q.eq("school", args.school!))
        .collect();
    } else if (args.graduationYear) {
      profiles = await profilesQuery
        .withIndex("by_graduationYear", (q) =>
          q.eq("graduationYear", args.graduationYear!)
        )
        .collect();
    } else if (args.industry) {
      profiles = await profilesQuery
        .withIndex("by_industry", (q) => q.eq("industry", args.industry!))
        .collect();
    } else if (args.country) {
      profiles = await profilesQuery
        .withIndex("by_country", (q) => q.eq("country", args.country!))
        .collect();
    } else {
      profiles = await profilesQuery.collect();
    }

    const searchTerm = args.searchTerm?.trim().toLowerCase();
    const schoolSet = new Set(args.schools ?? []);
    const programmeSet = new Set(args.programmes ?? []);
    const industrySet = new Set(args.industries ?? []);
    const countrySet = new Set(args.countries ?? []);

    profiles = profiles.filter((p) => {
      if (searchTerm) {
        const haystack = [
          p.displayName,
          p.currentCompany,
          p.jobTitle,
          p.school,
          p.programme,
          p.industry,
          p.city,
          p.country,
          ...p.skills,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(searchTerm)) return false;
      }
      if (schoolSet.size > 0 && !schoolSet.has(p.school)) return false;
      if (programmeSet.size > 0 && !programmeSet.has(p.programme)) return false;
      if (industrySet.size > 0 && (!p.industry || !industrySet.has(p.industry))) {
        return false;
      }
      if (countrySet.size > 0 && (!p.country || !countrySet.has(p.country))) {
        return false;
      }
      if (args.graduationYearMin && p.graduationYear < args.graduationYearMin) {
        return false;
      }
      if (args.graduationYearMax && p.graduationYear > args.graduationYearMax) {
        return false;
      }
      return true;
    });

    const referralJobs = await ctx.db
      .query("jobPostings")
      .withIndex("by_referral", (q) =>
        q.eq("referralAvailable", true).eq("status", "active")
      )
      .collect();
    const alumniWithReferral = new Set(referralJobs.map((job) => job.alumniId));

    // Enrich with user data and strip private fields
    let enriched = await Promise.all(
      profiles.map(async (p) => {
        const user = await ctx.db.get(p.userId);
        const { rollNumber, ...publicProfile } = p;
        void rollNumber;
        return {
          ...publicProfile,
          verificationStatus: user?.verificationStatus,
          role: user?.role,
          hasOpenReferral: alumniWithReferral.has(p.userId),
        };
      })
    );

    // Filter verified only if requested
    if (args.verifiedOnly) {
      return enriched.filter(
        (p) => p.verificationStatus === "woxsen_verified"
      );
    }

    if (args.referralOnly) {
      enriched = enriched.filter((p) => p.hasOpenReferral);
    }

    enriched.sort((a, b) => b._creationTime - a._creationTime);

    return enriched.slice(0, args.limit ?? 24);
  },
});

// ── Search Profiles ──
export const searchProfiles = query({
  args: { searchTerm: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const allProfiles = await ctx.db.query("profiles").collect();
    const term = args.searchTerm.toLowerCase();

    const matching = allProfiles.filter((p) => {
      return (
        p.displayName.toLowerCase().includes(term) ||
        (p.currentCompany?.toLowerCase().includes(term) ?? false) ||
        (p.jobTitle?.toLowerCase().includes(term) ?? false) ||
        p.skills.some((s) => s.toLowerCase().includes(term)) ||
        p.school.toLowerCase().includes(term) ||
        p.programme.toLowerCase().includes(term)
      );
    });

    // Enrich with user data
    return Promise.all(
      matching.map(async (p) => {
        const user = await ctx.db.get(p.userId);
        const referralJobs = await ctx.db
          .query("jobPostings")
          .withIndex("by_alumniId", (q) => q.eq("alumniId", p.userId))
          .collect();
        const { rollNumber, ...publicProfile } = p;
        void rollNumber;
        return {
          ...publicProfile,
          verificationStatus: user?.verificationStatus,
          role: user?.role,
          hasOpenReferral: referralJobs.some(
            (job) => job.status === "active" && job.referralAvailable
          ),
        };
      })
    );
  },
});

// ── Check Username Availability ──
export const checkUsername = query({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();
    return { available: !existing };
  },
});

// ── Onboarding Draft ──
export const getMyOnboardingDraft = query({
  args: {},
  handler: async (ctx) => {
    const user = await getAuthUser(ctx);
    if (!user) return null;

    return await ctx.db
      .query("onboardingDrafts")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .unique();
  },
});

export const saveOnboardingDraft = mutation({
  args: {
    step: v.number(),
    data: v.any(),
  },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);
    const existing = await ctx.db
      .query("onboardingDrafts")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        step: args.step,
        data: args.data,
        updatedAt: Date.now(),
      });
      return existing._id;
    }

    return await ctx.db.insert("onboardingDrafts", {
      userId: user._id,
      step: args.step,
      data: args.data,
      updatedAt: Date.now(),
    });
  },
});

// ── Analytics Helpers ──
export const topIndustries = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx);
    requireRole(user, ["admin"]);
    const profiles = await ctx.db.query("profiles").collect();
    const counts = new Map<string, number>();

    for (const profile of profiles) {
      if (!profile.industry) continue;
      counts.set(profile.industry, (counts.get(profile.industry) ?? 0) + 1);
    }

    return Array.from(counts.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, args.limit ?? 6);
  },
});
