"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { StatCard } from "@/components/shared/StatCard";
import { Users, Calendar, Briefcase, TrendingUp } from "lucide-react";

export default function AdminAnalyticsPage() {
  const totalUsers = useQuery(api.users.countByRole, {});
  const newThisWeek = useQuery(api.users.countNewUsers, { days: 7 });
  const newThisMonth = useQuery(api.users.countNewUsers, { days: 30 });
  const upcomingEvents = useQuery(api.events.countUpcomingEvents);
  const activeJobs = useQuery(api.jobs.countActiveJobs);
  const referralJobs = useQuery(api.jobs.countReferralJobs);

  return (
    <div className="space-y-8">
      <h1 className="text-h1 text-text-primary">Analytics</h1>

      <div>
        <h2 className="text-h3 text-text-primary mb-4">Registration</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Alumni" value={totalUsers ?? "—"} icon={<Users className="w-5 h-5" />} />
          <StatCard label="New This Week" value={newThisWeek ?? "—"} icon={<TrendingUp className="w-5 h-5" />} />
          <StatCard label="New This Month" value={newThisMonth ?? "—"} icon={<TrendingUp className="w-5 h-5" />} />
          <StatCard label="Upcoming Events" value={upcomingEvents ?? "—"} icon={<Calendar className="w-5 h-5" />} />
        </div>
      </div>

      <div>
        <h2 className="text-h3 text-text-primary mb-4">Job Board</h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard label="Active Postings" value={activeJobs ?? "—"} icon={<Briefcase className="w-5 h-5" />} />
          <StatCard label="Referral Open" value={referralJobs ?? "—"} icon={<Briefcase className="w-5 h-5" />} />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-border p-6">
        <p className="text-sm text-text-muted text-center">
          📊 Detailed charts (registration trends, RSVP rates, top industries) coming in Phase 4 with PostHog integration.
        </p>
      </div>
    </div>
  );
}
