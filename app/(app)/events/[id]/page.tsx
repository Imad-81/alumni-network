"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { formatDate, getInitials } from "@/lib/utils";
import { motion } from "framer-motion";
import { Calendar, MapPin, Globe, Users, Clock, ArrowLeft, Share2, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function EventDetailPage() {
  const params = useParams();
  const eventId = params.id as string;
  const event = useQuery(api.events.getEvent, {
    eventId: eventId as Id<"events">,
  });
  const rsvp = useMutation(api.events.rsvpToEvent);
  const [error, setError] = useState("");

  if (event === undefined) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="text-center py-20">
        <h1 className="text-h1 text-text-primary">Event not found</h1>
        <Link href="/events" className="text-primary font-medium mt-4 inline-block hover:underline">
          ← Back to Events
        </Link>
      </div>
    );
  }

  const handleRsvp = async (status: "going" | "maybe" | "not_going") => {
    setError("");
    try {
      await rsvp({ eventId: eventId as Id<"events">, status });
    } catch (rsvpError) {
      setError(
        rsvpError instanceof Error
          ? rsvpError.message
          : "Could not update RSVP"
      );
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-3xl mx-auto space-y-6"
    >
      <Link
        href="/events"
        className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary text-sm font-medium transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Events
      </Link>

      {/* Hero */}
      <div className="bg-white rounded-2xl border border-border overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
        <div
          className="h-48 relative"
          style={{
            background:
              event.type === "university"
                ? "linear-gradient(135deg, #E74B5F, #c93a4d)"
                : "linear-gradient(135deg, #0EA5E9, #0284C7)",
          }}
        >
          {event.coverImageUrl && (
            <Image
              src={event.coverImageUrl}
              alt={event.title}
              width={960}
              height={384}
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          {event.coverImageUrl && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-black/10" />
          )}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent)]" />
          <div className="absolute bottom-6 left-8">
            <span className="bg-white/20 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-full capitalize">
              {event.type} Event
            </span>
          </div>
        </div>

        <div className="p-8">
          <h1 className="text-h1 text-text-primary">{event.title}</h1>

          <div className="flex flex-wrap gap-4 mt-4 text-sm text-text-muted">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              {formatDate(event.startDate, "EEEE, MMMM d, yyyy")}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {formatDate(event.startDate, "h:mm a")}
            </span>
            {event.venue && (
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                {event.venue}
              </span>
            )}
            {event.isVirtual && (
              <span className="flex items-center gap-1.5 text-blue-600">
                <Globe className="w-4 h-4" />
                Virtual Event
              </span>
            )}
          </div>

          <p className="text-xs text-text-muted mt-2">
            Hosted by {event.hostName}
          </p>
        </div>
      </div>

      {/* Description */}
      <div className="bg-white rounded-2xl border border-border p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-1 h-6 bg-primary rounded-full" />
          <h2 className="text-h3 text-text-primary">About this event</h2>
        </div>
        <div className="text-body text-text-muted whitespace-pre-wrap">
          {event.description}
        </div>
      </div>

      {/* RSVP Panel */}
      <div className="bg-white rounded-2xl border border-border p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-1 h-6 bg-primary rounded-full" />
          <h2 className="text-h3 text-text-primary">RSVP</h2>
        </div>

        <div className="flex gap-3 mb-4">
          {(["going", "maybe", "not_going"] as const).map((status) => (
            <button
              key={status}
              onClick={() => handleRsvp(status)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                event.userRsvpStatus === status
                  ? status === "going"
                    ? "bg-primary text-white"
                    : status === "maybe"
                      ? "bg-warning text-white"
                      : "bg-text-muted text-white"
                  : "bg-bg text-text-muted hover:bg-border"
              }`}
            >
              {status === "going" ? "Going" : status === "maybe" ? "Maybe" : "Not Going"}
            </button>
          ))}
        </div>
        {error && <p className="text-sm text-destructive mb-3">{error}</p>}

        <div className="flex items-center gap-4 text-sm text-text-muted">
          <span className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            {event.goingCount} Going
          </span>
          <span>{event.maybeCount} Maybe</span>
        </div>

        {/* Avatar stack */}
        {event.goingProfiles && event.goingProfiles.length > 0 && (
          <div className="flex items-center mt-3">
            <div className="flex -space-x-2">
              {(event.goingProfiles as Array<{ displayName: string; photoUrl?: string | null }>).map((p, i) =>
                p.photoUrl ? (
                  <Image
                    key={i}
                    src={p.photoUrl}
                    alt={p.displayName}
                    width={32}
                    height={32}
                    className="w-8 h-8 rounded-full border-2 border-white object-cover"
                  />
                ) : (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full bg-primary-soft text-primary text-xs font-semibold flex items-center justify-center border-2 border-white"
                  >
                    {getInitials(p.displayName)}
                  </div>
                )
              )}
            </div>
            {event.goingCount > 8 && (
              <span className="text-xs text-text-muted ml-2">
                +{event.goingCount - 8} more
              </span>
            )}
          </div>
        )}
      </div>

      {event.virtualLink && (
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
          <p className="text-sm font-semibold text-blue-700">Virtual link</p>
          <a
            href={event.virtualLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:underline"
          >
            Join event <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      )}

      {/* Share */}
      <div className="flex gap-3">
        <button
          onClick={copyLink}
          className="inline-flex items-center gap-2 bg-white text-text-muted border border-border font-medium px-4 h-10 rounded-xl hover:border-primary/30 transition-all text-sm"
        >
          <Share2 className="w-4 h-4" />
          Copy Link
        </button>
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
            typeof window !== "undefined" ? window.location.href : ""
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-white text-text-muted border border-border font-medium px-4 h-10 rounded-xl hover:border-primary/30 transition-all text-sm"
        >
          LinkedIn
        </a>
      </div>
    </motion.div>
  );
}
