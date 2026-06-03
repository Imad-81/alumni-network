"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { Plus, Calendar } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

type AdminEvent = {
  _id: Id<"events">;
  title: string;
  type: "university" | "community";
  startDate: number;
  status: "draft" | "published" | "cancelled";
  goingCount: number;
  totalRsvps: number;
};

export default function AdminEventsPage() {
  const events = useQuery(api.events.listAllEvents);
  const setEventStatus = useMutation(api.events.setEventStatus);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-h1 text-text-primary">Event Management</h1>
        <Link href="/events/new" className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-5 h-10 rounded-xl hover:bg-primary-hover transition-all">
          <Plus className="w-4 h-4" /> Create Event
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-bg">
              <th className="text-left px-4 py-3 font-semibold text-text-primary">Title</th>
              <th className="text-left px-4 py-3 font-semibold text-text-primary">Type</th>
              <th className="text-left px-4 py-3 font-semibold text-text-primary">Date</th>
              <th className="text-left px-4 py-3 font-semibold text-text-primary">Status</th>
              <th className="text-left px-4 py-3 font-semibold text-text-primary">RSVPs</th>
              <th className="text-left px-4 py-3 font-semibold text-text-primary">Actions</th>
            </tr>
          </thead>
          <tbody>
            {events?.map((event: AdminEvent) => (
              <tr key={event._id} className="border-b border-border hover:bg-bg/50 transition-colors">
                <td className="px-4 py-3 font-medium text-text-primary">{event.title}</td>
                <td className="px-4 py-3"><span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${event.type === "university" ? "bg-primary-soft text-primary" : "bg-blue-50 text-blue-600"}`}>{event.type}</span></td>
                <td className="px-4 py-3 text-text-muted text-xs">{formatDate(event.startDate)}</td>
                <td className="px-4 py-3"><span className={`text-xs font-medium ${event.status === "published" ? "text-success" : event.status === "cancelled" ? "text-destructive" : "text-text-muted"}`}>{event.status}</span></td>
                <td className="px-4 py-3 text-text-muted">{event.goingCount} going · {event.totalRsvps} total</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {event.status !== "published" && (
                      <button
                        onClick={() => setEventStatus({ eventId: event._id as Id<"events">, status: "published" })}
                        className="text-xs font-semibold text-success hover:underline"
                      >
                        Publish
                      </button>
                    )}
                    {event.status === "published" && (
                      <button
                        onClick={() => setEventStatus({ eventId: event._id as Id<"events">, status: "draft" })}
                        className="text-xs font-semibold text-text-muted hover:underline"
                      >
                        Unpublish
                      </button>
                    )}
                    {event.status !== "cancelled" && (
                      <button
                        onClick={() => setEventStatus({ eventId: event._id as Id<"events">, status: "cancelled" })}
                        className="text-xs font-semibold text-destructive hover:underline"
                      >
                        Cancel
                      </button>
                    )}
                    <Link
                      href={`/events/${event._id}`}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      View
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {events && events.length === 0 && (
          <div className="text-center py-12"><Calendar className="w-10 h-10 text-text-muted mx-auto mb-2" /><p className="text-sm text-text-muted">No events yet</p></div>
        )}
      </div>
    </div>
  );
}
