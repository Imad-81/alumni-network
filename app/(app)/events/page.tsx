"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { formatDate, isUpcoming } from "@/lib/utils";
import {
  ArrowRight,
  Calendar,
  Globe,
  Grid2X2,
  List,
  MapPin,
  Plus,
  Users,
} from "lucide-react";

type EventListItem = {
  _id: string;
  type: "university" | "community";
  title: string;
  startDate: number;
  venue?: string;
  isVirtual: boolean;
  goingCount: number;
};

export default function EventsPage() {
  const currentUser = useQuery(api.users.getCurrentUser);
  const [typeFilter, setTypeFilter] = useState<"university" | "community" | "">("");
  const [formatFilter, setFormatFilter] = useState<"virtual" | "in_person" | "">("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [view, setView] = useState<"cards" | "calendar">("cards");
  const [showPast, setShowPast] = useState(false);

  const events = useQuery(api.events.listEvents, {
    type: typeFilter || undefined,
    format: formatFilter || undefined,
    dateFrom: dateFrom ? new Date(dateFrom).getTime() : undefined,
    dateTo: dateTo ? new Date(dateTo).getTime() : undefined,
  });

  const eventRows = (events ?? []) as EventListItem[];
  const upcoming = eventRows.filter((event) => isUpcoming(event.startDate));
  const past = eventRows.filter((event) => !isUpcoming(event.startDate));
  const canCreateCommunity =
    currentUser?.role === "alumni" &&
    currentUser.verificationStatus === "woxsen_verified";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-h1 text-text-primary">Events</h1>
          <p className="text-body text-text-muted mt-1">
            University events, reunions, and alumni-organised gatherings
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {currentUser?.role === "admin" && (
            <Link
              href="/events/new"
              className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-4 h-10 rounded-xl hover:bg-primary-hover transition-all text-sm"
            >
              <Plus className="w-4 h-4" />
              University Event
            </Link>
          )}
          {canCreateCommunity && (
            <Link
              href="/community/events/new"
              className="inline-flex items-center gap-2 bg-white text-primary border border-primary font-semibold px-4 h-10 rounded-xl hover:bg-primary-soft transition-all text-sm"
            >
              <Plus className="w-4 h-4" />
              Community Event
            </Link>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-border p-4 space-y-4">
        <div className="flex flex-wrap gap-2">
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
                  : "bg-bg text-text-muted hover:bg-border"
              }`}
            >
              {tab.label}
            </button>
          ))}
          {[
            { value: "", label: "Any Format" },
            { value: "in_person", label: "In-person" },
            { value: "virtual", label: "Virtual" },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFormatFilter(tab.value as typeof formatFilter)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                formatFilter === tab.value
                  ? "bg-primary text-white"
                  : "bg-bg text-text-muted hover:bg-border"
              }`}
            >
              {tab.label}
            </button>
          ))}
          <button
            onClick={() => setView(view === "cards" ? "calendar" : "cards")}
            className="ml-auto inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-bg text-text-muted hover:bg-border transition-all"
          >
            {view === "cards" ? (
              <Grid2X2 className="w-4 h-4" />
            ) : (
              <List className="w-4 h-4" />
            )}
            {view === "cards" ? "Calendar" : "Cards"}
          </button>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="text-xs font-medium text-text-muted">
            From
            <input
              type="date"
              value={dateFrom}
              onChange={(event) => setDateFrom(event.target.value)}
              className="mt-1 w-full h-10 px-3 rounded-lg border border-border bg-white text-sm text-text-primary focus:outline-none focus:border-primary"
            />
          </label>
          <label className="text-xs font-medium text-text-muted">
            To
            <input
              type="date"
              value={dateTo}
              onChange={(event) => setDateTo(event.target.value)}
              className="mt-1 w-full h-10 px-3 rounded-lg border border-border bg-white text-sm text-text-primary focus:outline-none focus:border-primary"
            />
          </label>
        </div>
      </div>

      {view === "calendar" ? (
        <CalendarList events={upcoming} />
      ) : (
        <EventGrid events={upcoming} title="Upcoming" warm />
      )}

      {past.length > 0 && (
        <div className="space-y-3">
          <button
            onClick={() => setShowPast((value) => !value)}
            className="text-h3 text-text-muted hover:text-text-primary transition-colors"
          >
            Past Events {showPast ? "−" : "+"}
          </button>
          {showPast && <EventGrid events={past} title="" muted />}
        </div>
      )}

      {events && events.length === 0 && (
        <div className="text-center py-16">
          <Calendar className="w-12 h-12 text-text-muted mx-auto mb-3" />
          <h3 className="text-h3 text-text-primary">No events yet</h3>
          <p className="text-sm text-text-muted mt-1">
            Events will appear here when published
          </p>
        </div>
      )}
    </div>
  );
}

function EventGrid({
  events,
  title,
  warm = false,
  muted = false,
}: {
  events: Array<{
    _id: string;
    type: "university" | "community";
    title: string;
    startDate: number;
    venue?: string;
    isVirtual: boolean;
    goingCount: number;
  }>;
  title: string;
  warm?: boolean;
  muted?: boolean;
}) {
  if (events.length === 0) return null;

  return (
    <div className={warm ? "rounded-2xl bg-primary-soft/30 p-4" : ""}>
      {title && <h2 className="text-h3 text-text-primary mb-4">{title}</h2>}
      <div className={`grid sm:grid-cols-2 lg:grid-cols-3 gap-4 ${muted ? "opacity-75" : ""}`}>
        {events.map((event, index) => (
          <motion.div
            key={event._id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
          >
            <Link
              href={`/events/${event._id}`}
              className="block bg-white rounded-2xl border border-border overflow-hidden hover:shadow-[0_8px_32px_rgba(231,75,95,0.12)] hover:border-primary/30 hover:-translate-y-0.5 transition-all duration-200"
            >
              <div
                className="h-[3px]"
                style={{
                  background: event.type === "university" ? "#E74B5F" : "#0EA5E9",
                }}
              />
              <div className="p-5">
                <div className="flex items-start justify-between mb-3 gap-3">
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
  );
}

function CalendarList({
  events,
}: {
  events: Array<{
    _id: string;
    title: string;
    startDate: number;
    type: "university" | "community";
    venue?: string;
  }>;
}) {
  if (events.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl border border-border overflow-hidden">
      {events.map((event) => (
        <Link
          key={event._id}
          href={`/events/${event._id}`}
          className="grid grid-cols-[92px_1fr] gap-4 p-4 border-b border-border last:border-b-0 hover:bg-bg transition-colors"
        >
          <div className="rounded-xl bg-primary-soft text-primary text-center py-3">
            <p className="text-xs font-semibold uppercase">
              {formatDate(event.startDate, "MMM")}
            </p>
            <p className="text-2xl font-bold">{formatDate(event.startDate, "d")}</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-text-primary">{event.title}</p>
            <p className="text-xs text-text-muted mt-1">
              {formatDate(event.startDate, "h:mm a")}
              {event.venue ? ` · ${event.venue}` : ""}
            </p>
            <p className="text-xs text-text-muted capitalize mt-1">{event.type}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
