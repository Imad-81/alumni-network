"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { ArrowLeft, Calendar, Upload } from "lucide-react";

interface EventFormProps {
  eventType: "university" | "community";
  title: string;
  subtitle: string;
  backHref: string;
}

export function EventForm({
  eventType,
  title,
  subtitle,
  backHref,
}: EventFormProps) {
  const router = useRouter();
  const createEvent = useMutation(api.events.createEvent);
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const currentUser = useQuery(api.users.getCurrentUser);
  const [loading, setLoading] = useState(false);

  const [eventTitle, setEventTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [rsvpDeadline, setRsvpDeadline] = useState("");
  const [venue, setVenue] = useState("");
  const [isVirtual, setIsVirtual] = useState(false);
  const [virtualLink, setVirtualLink] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("published");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState("");

  const handleCoverChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Use a JPG, PNG, or WebP image");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert("Max 10MB");
      return;
    }
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!eventTitle || !description || !startDate) return;
    setLoading(true);

    try {
      let coverImageStorageId: Id<"_storage"> | undefined;
      if (coverFile) {
        const url = await generateUploadUrl();
        const result = await fetch(url, {
          method: "POST",
          body: coverFile,
          headers: { "Content-Type": coverFile.type },
        });
        const { storageId } = await result.json();
        coverImageStorageId = storageId;
      }

      const eventId = await createEvent({
        type: eventType,
        title: eventTitle,
        description,
        coverImageStorageId,
        startDate: new Date(startDate).getTime(),
        endDate: endDate ? new Date(endDate).getTime() : undefined,
        rsvpDeadline: rsvpDeadline
          ? new Date(rsvpDeadline).getTime()
          : undefined,
        venue: venue || undefined,
        isVirtual,
        virtualLink: virtualLink || undefined,
        status,
      });
      router.push(`/events/${eventId}`);
    } catch (error) {
      console.error(error);
      alert("Failed to create event");
    } finally {
      setLoading(false);
    }
  };

  if (eventType === "community" && currentUser === undefined) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl border border-border p-8 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <div className="h-6 w-48 bg-bg rounded-full animate-pulse mb-4" />
          <div className="h-4 w-full bg-bg rounded-full animate-pulse" />
        </div>
      </div>
    );
  }

  if (
    eventType === "community" &&
    currentUser?.verificationStatus !== "woxsen_verified"
  ) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <div className="bg-white rounded-2xl border border-border p-8 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <div className="w-10 h-10 rounded-xl bg-primary-soft flex items-center justify-center mb-5">
            <Calendar className="w-5 h-5 text-primary" />
          </div>
          <h1 className="text-h2 text-text-primary mb-2">
            Woxsen verification required
          </h1>
          <p className="text-text-muted leading-relaxed">
            Community events can be created by alumni after an admin grants the
            Woxsen Verified badge.
          </p>
          <Link
            href="/events"
            className="mt-6 inline-flex items-center justify-center h-11 px-5 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-colors"
          >
            View Events
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary text-sm font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      <div className="bg-white rounded-2xl border border-border p-8 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-primary-soft flex items-center justify-center">
            <Calendar className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-h2 text-text-primary">{title}</h1>
            <p className="text-sm text-text-muted">{subtitle}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-text-primary mb-2">
              Cover Image
            </label>
            <div className="rounded-xl border border-border overflow-hidden bg-bg">
              {coverPreview ? (
                <Image
                  src={coverPreview}
                  alt="Event cover preview"
                  width={960}
                  height={540}
                  className="w-full aspect-video object-cover"
                  unoptimized
                />
              ) : (
                <div className="aspect-video flex items-center justify-center text-text-muted">
                  <Upload className="w-8 h-8" />
                </div>
              )}
            </div>
            <label className="mt-2 inline-flex cursor-pointer text-primary text-sm font-medium hover:underline">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleCoverChange}
                className="hidden"
              />
              {coverPreview ? "Change image" : "Upload image"}
            </label>
          </div>

          <TextInput label="Title *" value={eventTitle} onChange={setEventTitle} required />

          <div>
            <label className="block text-sm font-semibold text-text-primary mb-2">
              Description *
            </label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
              rows={5}
              className="w-full px-4 py-3 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-none"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <TextInput
              label="Start Date *"
              type="datetime-local"
              value={startDate}
              onChange={setStartDate}
              required
            />
            <TextInput
              label="End Date"
              type="datetime-local"
              value={endDate}
              onChange={setEndDate}
            />
            <TextInput
              label="RSVP Deadline"
              type="datetime-local"
              value={rsvpDeadline}
              onChange={setRsvpDeadline}
            />
            <TextInput label="Venue" value={venue} onChange={setVenue} />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isVirtual}
              onChange={(event) => setIsVirtual(event.target.checked)}
              className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
            />
            <span className="text-sm text-text-primary font-medium">
              Virtual event
            </span>
          </label>

          {isVirtual && (
            <TextInput
              label="Virtual Link"
              type="url"
              value={virtualLink}
              onChange={setVirtualLink}
            />
          )}

          <div>
            <label className="block text-sm font-semibold text-text-primary mb-2">
              Status
            </label>
            <div className="flex gap-2">
              {(["draft", "published"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setStatus(value)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    status === value
                      ? "bg-primary text-white"
                      : "bg-bg text-text-muted hover:bg-border"
                  }`}
                >
                  {value === "draft" ? "Save Draft" : "Publish"}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !eventTitle || !description || !startDate}
            className="w-full h-12 bg-primary text-white font-semibold rounded-xl hover:bg-primary-hover active:scale-[0.98] transition-all duration-150 disabled:opacity-50"
          >
            {loading ? "Saving..." : status === "draft" ? "Save Draft" : "Publish Event"}
          </button>
        </form>
      </div>
    </div>
  );
}

function TextInput({
  label,
  value,
  onChange,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-sm font-semibold text-text-primary">
      {label}
      <input
        type={type}
        value={value}
        required={required}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
      />
    </label>
  );
}
