"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { formatDate, isUpcoming } from "@/lib/utils";
import { Calendar, MapPin, Users, Globe, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function EventsPage() {
  const [typeFilter, setTypeFilter] = useState<"university" | "community" | "">("");
  const events = useQuery(api.events.listEvents, {
    type: typeFilter ? typeFilter : undefined,
  });

  const upcoming = events?.filter((e) => isUpcoming(e.startDate)) ?? [];
  const past = events?.filter((e) => !isUpcoming(e.startDate)) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h1 text-text-primary">Events</h1>
        <p className="text-body text-text-muted mt-1">
          University events, reunions, and alumni-organised gatherings
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {[
          { value: "", label: "All Events" },
          { value: "university", label: "University" },
          { value: "community", label: "Community" },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setTypeFilter(tab.value as typeof typeFilter)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              typeFilter === tab.value
                ? "bg-primary text-white"
                : "bg-white text-text-muted border border-border hover:border-primary/30"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Upcoming Events */}
      {upcoming.length > 0 && (
        <div>
          <h2 className="text-h3 text-text-primary mb-4">Upcoming</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {upcoming.map((event, i) => (
              <motion.div
                key={event._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
              >
                <Link
                  href={`/events/${event._id}`}
                  className="block bg-white rounded-2xl border border-border overflow-hidden hover:shadow-[0_8px_32px_rgba(231,75,95,0.12)] hover:border-primary/30 hover:-translate-y-0.5 transition-all duration-200"
                >
                  {/* Top border accent */}
                  <div
                    className="h-[3px]"
                    style={{
                      background: event.type === "university" ? "#E74B5F" : "#0EA5E9",
                    }}
                  />
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-h3 text-text-primary">{event.title}</h3>
                        <p className="text-xs text-text-muted mt-1 capitalize">
                          {event.type} event
                        </p>
                      </div>
                      <span className="bg-white border border-border rounded-lg px-2.5 py-1 text-xs font-semibold text-primary whitespace-nowrap">
                        {formatDate(event.startDate, "d MMM")}
                      </span>
                    </div>

                    {event.venue && (
                      <p className="text-xs text-text-muted flex items-center gap-1 mb-1">
                        <MapPin className="w-3 h-3" />
                        {event.venue}
                      </p>
                    )}
                    {event.isVirtual && (
                      <span className="inline-flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full mt-1">
                        <Globe className="w-3 h-3" />
                        Virtual
                      </span>
                    )}

                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-1 text-xs text-text-muted">
                        <Users className="w-3.5 h-3.5" />
                        {event.goingCount} Going
                      </div>
                      <span className="text-xs text-primary font-semibold flex items-center gap-1">
                        RSVP <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Past Events */}
      {past.length > 0 && (
        <div>
          <h2 className="text-h3 text-text-muted mb-4">Past Events</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 opacity-70">
            {past.map((event) => (
              <Link
                key={event._id}
                href={`/events/${event._id}`}
                className="block bg-white rounded-2xl border border-border p-5"
              >
                <h3 className="text-sm font-semibold text-text-primary">
                  {event.title}
                </h3>
                <p className="text-xs text-text-muted mt-1">
                  {formatDate(event.startDate, "MMM d, yyyy")}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Empty */}
      {events && events.length === 0 && (
        <div className="text-center py-16">
          <Calendar className="w-12 h-12 text-text-muted mx-auto mb-3" />
          <h3 className="text-h3 text-text-primary">No events yet</h3>
          <p className="text-sm text-text-muted mt-1">Events will appear here when published</p>
        </div>
      )}
    </div>
  );
}
