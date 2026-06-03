"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatRelativeTime } from "@/lib/utils";
import { motion } from "framer-motion";
import { Bell, Calendar, Briefcase, ShieldCheck, Users, CheckCheck } from "lucide-react";
import Link from "next/link";
import { Doc } from "@/convex/_generated/dataModel";

const iconMap: Record<string, React.ReactNode> = {
  event_new: <Calendar className="w-4 h-4 text-primary" />,
  event_reminder: <Calendar className="w-4 h-4 text-warning" />,
  job_new: <Briefcase className="w-4 h-4 text-purple-600" />,
  badge_granted: <ShieldCheck className="w-4 h-4 text-success" />,
  rsvp_milestone: <Users className="w-4 h-4 text-blue-600" />,
};

export default function NotificationsPage() {
  const notifications = useQuery(api.notifications.listNotifications);
  const markRead = useMutation(api.notifications.markRead);
  const markAllRead = useMutation(api.notifications.markAllRead);

  const notificationRows = (notifications ?? []) as Doc<"notifications">[];
  const unreadCount = notificationRows.filter((notification) => !notification.read).length;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 text-text-primary">Notifications</h1>
          {unreadCount > 0 && (
            <p className="text-sm text-text-muted mt-1">{unreadCount} unread</p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={() => markAllRead({})}
            className="inline-flex items-center gap-2 text-sm text-primary font-medium hover:underline"
          >
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {notifications && notifications.length === 0 && (
        <div className="text-center py-16">
          <Bell className="w-12 h-12 text-text-muted mx-auto mb-3" />
          <h3 className="text-h3 text-text-primary">No notifications yet</h3>
          <p className="text-sm text-text-muted mt-1">You&apos;ll be notified about events, badges, and more</p>
        </div>
      )}

      <div className="space-y-2">
        {notificationRows.map((notif, i) => (
          <motion.div
            key={notif._id}
            initial={{ opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
          >
            {notif.linkTo ? (
              <Link
                href={notif.linkTo}
                onClick={() => !notif.read && markRead({ notificationId: notif._id })}
                className={`block rounded-xl border p-4 transition-all duration-200 hover:shadow-sm ${
                  notif.read
                    ? "bg-white border-border"
                    : "bg-primary-soft/30 border-primary/10"
                }`}
              >
                <NotifContent notif={notif} />
              </Link>
            ) : (
              <div
                onClick={() => !notif.read && markRead({ notificationId: notif._id })}
                className={`rounded-xl border p-4 cursor-pointer transition-all duration-200 ${
                  notif.read
                    ? "bg-white border-border"
                    : "bg-primary-soft/30 border-primary/10"
                }`}
              >
                <NotifContent notif={notif} />
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function NotifContent({ notif }: { notif: { type: string; title: string; body: string; createdAt: number; read: boolean } }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-full bg-bg flex items-center justify-center flex-shrink-0 mt-0.5">
        {iconMap[notif.type] ?? <Bell className="w-4 h-4 text-text-muted" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary">{notif.title}</p>
        <p className="text-xs text-text-muted mt-0.5">{notif.body}</p>
        <p className="text-[10px] text-text-placeholder mt-1">
          {formatRelativeTime(notif.createdAt)}
        </p>
      </div>
      {!notif.read && (
        <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
      )}
    </div>
  );
}
