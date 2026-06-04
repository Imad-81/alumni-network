"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { TagInput } from "@/components/shared/TagInput";
import { EMPLOYMENT_TYPES } from "@/lib/constants";
import { Briefcase, ArrowLeft, CheckCircle } from "lucide-react";
import Link from "next/link";
import { Doc } from "@/convex/_generated/dataModel";

export default function PostJobPage() {
  const profile = useQuery(api.profiles.getMyProfile);

  if (profile === undefined) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return <PostJobForm profile={profile} />;
}

function PostJobForm({ profile }: { profile: Doc<"profiles"> | null }) {
  const router = useRouter();
  const createJob = useMutation(api.jobs.createJobPosting);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [companyName, setCompanyName] = useState(profile?.currentCompany ?? "");
  const [roleTitle, setRoleTitle] = useState("");
  const [employmentType, setEmploymentType] =
    useState<"full_time" | "internship" | "contract" | "part_time">("full_time");
  const [description, setDescription] = useState("");
  const [skillsRequired, setSkillsRequired] = useState<string[]>([]);
  const [location, setLocation] = useState("");
  const [isRemote, setIsRemote] = useState(false);
  const [applyLink, setApplyLink] = useState("");
  const [referralAvailable, setReferralAvailable] = useState(false);
  const [referralSlots, setReferralSlots] = useState<number>(1);
  const [expiresAt, setExpiresAt] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!companyName || !roleTitle || !description || !applyLink) return;
    setLoading(true);
    try {
      await createJob({
        companyName,
        roleTitle,
        employmentType,
        description,
        skillsRequired,
        location: location || undefined,
        isRemote,
        applyLink,
        referralAvailable,
        referralSlots:
          referralAvailable && referralSlots > 0 ? referralSlots : undefined,
        expiresAt: expiresAt ? new Date(expiresAt).getTime() : undefined,
      });
      setSuccess(true);
      setTimeout(() => router.push("/dashboard"), 1200);
    } catch (error) {
      console.error(error);
      alert("Failed to post job");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-xl mx-auto text-center py-20">
        <CheckCircle className="w-12 h-12 text-success mx-auto mb-4" />
        <h1 className="text-h2 text-text-primary">Opportunity shared</h1>
        <p className="text-sm text-text-muted mt-2">
          Management staff have been notified and can follow up from the job board.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary text-sm font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      <div className="bg-white rounded-2xl border border-border p-8 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-primary-soft flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-h2 text-text-primary">Share an Opportunity</h1>
            <p className="text-sm text-text-muted">
              Post a job for the Management team to share with students
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <TextInput label="Company *" value={companyName} onChange={setCompanyName} required />
            <TextInput label="Role Title *" value={roleTitle} onChange={setRoleTitle} required />
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-primary mb-2">
              Employment Type
            </label>
            <div className="flex flex-wrap gap-2">
              {EMPLOYMENT_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setEmploymentType(type.value as typeof employmentType)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    employmentType === type.value
                      ? "bg-primary text-white"
                      : "bg-bg text-text-muted hover:bg-border"
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-primary mb-2">
              Description *
            </label>
            <textarea
              value={description}
              onChange={(event) =>
                setDescription(event.target.value.slice(0, 1000))
              }
              required
              rows={5}
              placeholder="Job description..."
              className="w-full px-4 py-3 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-none"
            />
            <p className="text-xs text-text-muted text-right mt-1">
              {description.length}/1000
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-primary mb-2">
              Skills Required
            </label>
            <TagInput
              value={skillsRequired}
              onChange={setSkillsRequired}
              placeholder="Add required skills"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <TextInput label="Location" value={location} onChange={setLocation} placeholder="City, Country" />
            <TextInput label="Apply Link or Email *" value={applyLink} onChange={setApplyLink} required />
            <TextInput label="Expiry Date" type="date" value={expiresAt} onChange={setExpiresAt} />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isRemote}
                onChange={(event) => setIsRemote(event.target.checked)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
              />
              <span className="text-sm text-text-primary font-medium">
                Remote-friendly
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={referralAvailable}
                onChange={(event) => setReferralAvailable(event.target.checked)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
              />
              <span className="text-sm text-text-primary font-medium">
                I can refer candidates
              </span>
            </label>
          </div>

          {referralAvailable && (
            <TextInput
              label="Referral Slots"
              type="number"
              value={String(referralSlots)}
              onChange={(value) => setReferralSlots(Number(value))}
            />
          )}

          <button
            type="submit"
            disabled={loading || !companyName || !roleTitle || !description || !applyLink}
            className="w-full h-12 bg-primary text-white font-semibold rounded-xl hover:bg-primary-hover active:scale-[0.98] transition-all duration-150 disabled:opacity-50"
          >
            {loading ? "Posting..." : "Post Opportunity"}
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
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="block text-sm font-semibold text-text-primary">
      {label}
      <input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
      />
    </label>
  );
}
