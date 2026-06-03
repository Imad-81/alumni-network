"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { StatCard } from "@/components/shared/StatCard";
import { Users, Calendar, Briefcase, TrendingUp } from "lucide-react";
import Link from "next/link";

export default function AdminDashboardPage() {
  const totalUsers = useQuery(api.users.countByRole, {});
  const upcomingEvents = useQuery(api.events.countUpcomingEvents);
  const activeJobs = useQuery(api.jobs.countActiveJobs);
  const newThisWeek = useQuery(api.users.countNewUsers, { days: 7 });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-h1 text-text-primary">Admin Overview</h1>
        <p className="text-body text-text-muted mt-1">Platform metrics and quick actions</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Alumni" value={totalUsers ?? "—"} icon={<Users className="w-5 h-5" />} />
        <StatCard label="New This Week" value={newThisWeek ?? "—"} icon={<TrendingUp className="w-5 h-5" />} />
        <StatCard label="Upcoming Events" value={upcomingEvents ?? "—"} icon={<Calendar className="w-5 h-5" />} />
        <StatCard label="Active Jobs" value={activeJobs ?? "—"} icon={<Briefcase className="w-5 h-5" />} />
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {[
          { label: "Manage Alumni", desc: "View, verify, and manage alumni profiles", href: "/admin/alumni" },
          { label: "Manage Events", desc: "Create and manage university events", href: "/admin/events" },
          { label: "Broadcast", desc: "Send notifications to all alumni", href: "/admin/broadcast" },
        ].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="bg-white rounded-xl border border-border p-5 hover:shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:border-primary/20 hover:-translate-y-0.5 transition-all duration-200"
          >
            <h3 className="text-h3 text-text-primary">{action.label}</h3>
            <p className="text-sm text-text-muted mt-1">{action.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
