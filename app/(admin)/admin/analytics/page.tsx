"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { StatCard } from "@/components/shared/StatCard";
import { Users, Calendar, TrendingUp } from "lucide-react";

export default function AdminAnalyticsPage() {
  const totalUsers = useQuery(api.users.countByRole, {});
  const newThisWeek = useQuery(api.users.countNewUsers, { days: 7 });
  const newThisMonth = useQuery(api.users.countNewUsers, { days: 30 });
  const registrationTrend = useQuery(api.users.registrationTrend, { months: 6 });
  const eventStats = useQuery(api.events.rsvpStats);
  const jobActivity = useQuery(api.jobs.boardActivity);
  const topIndustries = useQuery(api.profiles.topIndustries, { limit: 6 });

  return (
    <div className="space-y-8">
      <h1 className="text-h1 text-text-primary">Analytics</h1>

      <div>
        <h2 className="text-h3 text-text-primary mb-4">Registration</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Alumni" value={totalUsers ?? "—"} icon={<Users className="w-5 h-5" />} />
          <StatCard label="New This Week" value={newThisWeek ?? "—"} icon={<TrendingUp className="w-5 h-5" />} />
          <StatCard label="New This Month" value={newThisMonth ?? "—"} icon={<TrendingUp className="w-5 h-5" />} />
          <StatCard label="Published Events" value={eventStats?.publishedEvents ?? "—"} icon={<Calendar className="w-5 h-5" />} />
        </div>
      </div>

      <ChartCard title="Registration Trend">
        <BarChart
          items={(registrationTrend ?? []).map((item: { label: string; count: number }) => ({
            label: item.label,
            value: item.count,
          }))}
        />
      </ChartCard>

      <div className="grid lg:grid-cols-2 gap-4">
        <ChartCard title="Event RSVP Rates">
          <div className="grid grid-cols-3 gap-3">
            <MiniMetric label="Events" value={eventStats?.totalEvents ?? 0} />
            <MiniMetric label="Total RSVPs" value={eventStats?.totalRsvps ?? 0} />
            <MiniMetric label="Avg. Going" value={eventStats?.averageGoing ?? 0} />
          </div>
        </ChartCard>

        <ChartCard title="Job Board Activity">
          <div className="grid grid-cols-3 gap-3">
            <MiniMetric label="Active" value={jobActivity?.active ?? 0} />
            <MiniMetric label="Referral" value={jobActivity?.referral ?? 0} />
            <MiniMetric label="Follow-up" value={jobActivity?.followUp ?? 0} />
          </div>
        </ChartCard>
      </div>

      <ChartCard title="Top Industries">
        <BarChart
          items={(topIndustries ?? []).map((item: { label: string; count: number }) => ({
            label: item.label,
            value: item.count,
          }))}
        />
      </ChartCard>
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-border p-6">
      <h2 className="text-h3 text-text-primary mb-4">{title}</h2>
      {children}
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-bg rounded-xl p-4">
      <p className="text-xs text-text-muted font-medium">{label}</p>
      <p className="text-2xl font-semibold text-text-primary mt-1">{value}</p>
    </div>
  );
}

function BarChart({ items }: { items: Array<{ label: string; value: number }> }) {
  const max = Math.max(...items.map((item) => item.value), 1);

  if (items.length === 0) {
    return <p className="text-sm text-text-muted">No data yet</p>;
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.label}>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-medium text-text-primary">{item.label}</span>
            <span className="text-text-muted">{item.value}</span>
          </div>
          <div className="h-2 rounded-full bg-bg overflow-hidden">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${Math.max(6, (item.value / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
