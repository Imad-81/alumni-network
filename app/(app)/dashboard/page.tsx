"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { StatCard } from "@/components/shared/StatCard";
import { Badge } from "@/components/shared/Badge";
import { motion } from "framer-motion";
import { getGreeting, calculateProfileCompletion, formatDate } from "@/lib/utils";
import { Users, Calendar, Briefcase, TrendingUp, ArrowRight, Plus } from "lucide-react";
import Link from "next/link";
import { Doc, Id } from "@/convex/_generated/dataModel";

type RecentJob = Doc<"jobPostings"> & {
  alumniName?: string;
};

type DashboardEvent = {
  _id: string;
  title: string;
  startDate: number;
};

type RecentProfile = {
  _id: string;
  username: string;
  displayName: string;
  graduationYear: number;
  programme: string;
};

const fadeIn = {
  hidden: { opacity: 0, y: 10 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
};

export default function DashboardPage() {
  const { user: clerkUser } = useUser();
  const currentUser = useQuery(api.users.getCurrentUser);
  const profile = useQuery(api.profiles.getMyProfile);
  const totalUsers = useQuery(api.users.countByRole, {});
  const upcomingEvents = useQuery(api.events.countUpcomingEvents);
  const upcomingEventList = useQuery(api.events.listEvents, {});
  const newUsersThisWeek = useQuery(api.users.countNewUsers, { days: 7 });

  // Management-specific
  const activeJobs = useQuery(api.jobs.countActiveJobs);
  const referralJobs = useQuery(api.jobs.countReferralJobs);
  const myJobs = useQuery(
    api.jobs.getMyJobPostings,
    currentUser?.role === "alumni" ? {} : "skip"
  );
  const recentJobs = useQuery(
    api.jobs.listJobPostings,
    currentUser?.role === "management_staff" || currentUser?.role === "admin"
      ? { status: "active" }
      : "skip"
  );
  const recentProfiles = useQuery(api.profiles.listProfiles, { limit: 4 });
  const closeJob = useMutation(api.jobs.closeJobPosting);

  const isManagement = currentUser?.role === "management_staff" || currentUser?.role === "admin";
  const greeting = getGreeting();
  const firstName = profile?.displayName?.split(" ")[0] ?? clerkUser?.firstName ?? "there";
  const profileCompletion = profile ? calculateProfileCompletion(profile) : 0;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Welcome Header */}
      <motion.div variants={fadeIn} custom={0}>
        <h1 className="text-h1 text-text-primary">
          {greeting}, {firstName} 👋
        </h1>
        {profileCompletion < 80 && (
          <div className="mt-3 bg-white rounded-xl border border-border p-4 flex items-center gap-4">
            <div className="flex-1">
              <p className="text-sm font-medium text-text-primary">
                Complete your profile — {profileCompletion}% done
              </p>
              <div className="mt-2 h-2 bg-bg rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${profileCompletion}%` }}
                />
              </div>
            </div>
            <Link
              href="/profile/edit"
              className="text-primary text-sm font-semibold hover:underline whitespace-nowrap"
            >
              Complete Profile →
            </Link>
          </div>
        )}
      </motion.div>

      {/* Stats */}
      <motion.div
        variants={fadeIn}
        custom={1}
        className="grid grid-cols-2 lg:grid-cols-3 gap-4"
      >
        <StatCard
          label="Alumni on Portal"
          value={totalUsers ?? "—"}
          icon={<Users className="w-5 h-5" />}
        />
        <StatCard
          label="Upcoming Events"
          value={upcomingEvents ?? "—"}
          icon={<Calendar className="w-5 h-5" />}
        />
        {isManagement ? (
          <StatCard
            label="Active Job Posts"
            value={activeJobs ?? "—"}
            icon={<Briefcase className="w-5 h-5" />}
          />
        ) : (
          <StatCard
            label="New This Week"
            value={newUsersThisWeek ?? "—"}
            icon={<TrendingUp className="w-5 h-5" />}
          />
        )}
      </motion.div>

      {/* Management-specific extra stats */}
      {isManagement && (
        <motion.div
          variants={fadeIn}
          custom={2}
          className="grid grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <StatCard
            label="Referral Open"
            value={referralJobs ?? "—"}
            icon={<Briefcase className="w-5 h-5" />}
          />
          <StatCard
            label="New Alumni This Week"
            value={newUsersThisWeek ?? "—"}
            icon={<Users className="w-5 h-5" />}
          />
        </motion.div>
      )}

      {/* Quick Actions (Management) */}
      {isManagement && (
        <motion.div variants={fadeIn} custom={3}>
          <h2 className="text-h3 text-text-primary mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Job Board", href: "/jobs", icon: Briefcase },
              { label: "All Alumni", href: "/directory", icon: Users },
              { label: "Events", href: "/events", icon: Calendar },
              ...(currentUser?.role === "admin"
                ? [{ label: "Admin Panel", href: "/admin", icon: TrendingUp }]
                : []),
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="bg-white rounded-xl border border-border p-4 flex items-center gap-3 hover:shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:border-primary/20 hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="w-9 h-9 rounded-lg bg-primary-soft flex items-center justify-center">
                  <action.icon className="w-4 h-4 text-primary" />
                </div>
                <span className="text-sm font-medium text-text-primary">
                  {action.label}
                </span>
              </Link>
            ))}
          </div>
        </motion.div>
      )}

      {/* Share an Opportunity */}
      {currentUser?.role === "alumni" && (
        <motion.div variants={fadeIn} custom={3}>
          <div className="bg-gradient-to-r from-primary to-[#c93a4d] rounded-2xl p-6 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.1),transparent)] pointer-events-none" />
            <h3 className="text-h3 text-white relative">
              Is your company hiring?
            </h3>
            <p className="text-white/80 text-sm mt-1 relative">
              Post a referral opportunity for Woxsen students and alumni.
            </p>
            <Link
              href="/jobs/post"
              className="mt-4 inline-flex items-center gap-2 bg-white text-primary font-semibold px-5 h-10 rounded-xl hover:bg-white/90 active:scale-[0.98] transition-all duration-150 relative"
            >
              <Plus className="w-4 h-4" />
              Post a Job
            </Link>
          </div>
        </motion.div>
      )}

      {currentUser?.role === "alumni" && myJobs && myJobs.length > 0 && (
        <motion.div variants={fadeIn} custom={4}>
          <h2 className="text-h3 text-text-primary mb-4">Your Job Posts</h2>
          <div className="space-y-2">
            {(myJobs as Doc<"jobPostings">[]).slice(0, 3).map((job) => (
              <div
                key={job._id}
                className="bg-white rounded-xl border border-border p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-semibold text-text-primary">
                    {job.roleTitle}
                  </p>
                  <p className="text-xs text-text-muted">
                    {job.companyName} · {job.status}
                  </p>
                </div>
                {job.status === "active" && (
                  <button
                    onClick={() =>
                      closeJob({ jobId: job._id as Id<"jobPostings"> })
                    }
                    className="text-xs font-semibold text-destructive hover:underline"
                  >
                    Close
                  </button>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {isManagement && recentJobs && recentJobs.length > 0 && (
        <motion.div variants={fadeIn} custom={4}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-h3 text-text-primary">Recent Job Postings</h2>
            <Link href="/jobs" className="text-sm font-semibold text-primary hover:underline">
              View board
            </Link>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {(recentJobs as RecentJob[]).slice(0, 4).map((job) => (
              <Link
                key={job._id}
                href={`/jobs/${job._id}`}
                className="bg-white rounded-xl border border-border p-4 hover:border-primary/30 transition-all"
              >
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-text-primary">
                    {job.roleTitle}
                  </p>
                  {job.referralAvailable && <Badge variant="hiring" />}
                </div>
                <p className="text-xs text-text-muted mt-1">
                  {job.companyName} · by {job.alumniName}
                </p>
              </Link>
            ))}
          </div>
        </motion.div>
      )}

      {upcomingEventList && upcomingEventList.length > 0 && (
        <motion.div variants={fadeIn} custom={5}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-h3 text-text-primary">Upcoming Events</h2>
            <Link href="/events" className="text-sm font-semibold text-primary hover:underline">
              View events
            </Link>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {(upcomingEventList as DashboardEvent[]).slice(0, 4).map((event) => (
              <Link
                key={event._id}
                href={`/events/${event._id}`}
                className="min-w-64 bg-white rounded-xl border border-border p-4 hover:border-primary/30 transition-all"
              >
                <p className="text-sm font-semibold text-text-primary">
                  {event.title}
                </p>
                <p className="text-xs text-text-muted mt-1">
                  {formatDate(event.startDate)}
                </p>
              </Link>
            ))}
          </div>
        </motion.div>
      )}

      {recentProfiles && recentProfiles.length > 0 && (
        <motion.div variants={fadeIn} custom={6}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-h3 text-text-primary">Recently Joined Alumni</h2>
            <Link href="/directory" className="text-sm font-semibold text-primary hover:underline">
              View directory
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(recentProfiles as RecentProfile[]).slice(0, 4).map((recent) => (
              <Link
                key={recent._id}
                href={`/alumni/${recent.username}`}
                className="bg-white rounded-xl border border-border p-4 hover:border-primary/30 transition-all"
              >
                <p className="text-sm font-semibold text-text-primary">
                  {recent.displayName}
                </p>
                <p className="text-xs text-text-muted mt-1">
                  Class {recent.graduationYear} · {recent.programme}
                </p>
              </Link>
            ))}
          </div>
        </motion.div>
      )}

      {/* Quick Links */}
      <motion.div variants={fadeIn} custom={7}>
        <div className="grid md:grid-cols-2 gap-4">
          <Link
            href="/directory"
            className="bg-white rounded-xl border border-border p-5 flex items-center justify-between hover:shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:border-primary/20 transition-all duration-200 group"
          >
            <div>
              <h3 className="text-h3 text-text-primary">Browse Directory</h3>
              <p className="text-sm text-text-muted mt-1">
                Find batchmates and connect with alumni
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-text-muted group-hover:text-primary transition-colors" />
          </Link>
          <Link
            href="/events"
            className="bg-white rounded-xl border border-border p-5 flex items-center justify-between hover:shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:border-primary/20 transition-all duration-200 group"
          >
            <div>
              <h3 className="text-h3 text-text-primary">Upcoming Events</h3>
              <p className="text-sm text-text-muted mt-1">
                RSVP for reunions and university gatherings
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-text-muted group-hover:text-primary transition-colors" />
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}
