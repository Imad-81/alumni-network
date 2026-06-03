"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { TagInput } from "@/components/shared/TagInput";
import { EMPLOYMENT_TYPES } from "@/lib/constants";
import { Briefcase, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function PostJobPage() {
  const router = useRouter();
  const profile = useQuery(api.profiles.getMyProfile);
  const createJob = useMutation(api.jobs.createJobPosting);
  const [loading, setLoading] = useState(false);

  const [companyName, setCompanyName] = useState(profile?.currentCompany ?? "");
  const [roleTitle, setRoleTitle] = useState("");
  const [employmentType, setEmploymentType] = useState<"full_time" | "internship" | "contract" | "part_time">("full_time");
  const [description, setDescription] = useState("");
  const [skillsRequired, setSkillsRequired] = useState<string[]>([]);
  const [location, setLocation] = useState("");
  const [isRemote, setIsRemote] = useState(false);
  const [applyLink, setApplyLink] = useState("");
  const [referralAvailable, setReferralAvailable] = useState(false);
  const [referralSlots, setReferralSlots] = useState<number>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
        referralSlots: referralAvailable && referralSlots > 0 ? referralSlots : undefined,
      });
      router.push("/dashboard");
    } catch (error) {
      console.error(error);
      alert("Failed to post job");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary text-sm font-medium">
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      <div className="bg-white rounded-2xl border border-border p-8 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-primary-soft flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-h2 text-text-primary">Share an Opportunity</h1>
            <p className="text-sm text-text-muted">Post a job for the CTD team to share with students</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-text-primary mb-2">Company *</label>
              <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required placeholder="Company name" className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-text-primary mb-2">Role Title *</label>
              <input type="text" value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} required placeholder="Job title" className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-primary mb-2">Employment Type</label>
            <div className="flex flex-wrap gap-2">
              {EMPLOYMENT_TYPES.map((t) => (
                <button key={t.value} type="button" onClick={() => setEmploymentType(t.value as typeof employmentType)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${employmentType === t.value ? "bg-primary text-white" : "bg-bg text-text-muted hover:bg-border"}`}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-primary mb-2">Description *</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value.slice(0, 1000))} required rows={4} placeholder="Job description..." className="w-full px-4 py-3 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-none" />
            <p className="text-xs text-text-muted text-right mt-1">{description.length}/1000</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-primary mb-2">Skills Required</label>
            <TagInput value={skillsRequired} onChange={setSkillsRequired} placeholder="Add required skills" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-text-primary mb-2">Location</label>
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, Country" className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-text-primary mb-2">Apply Link *</label>
              <input type="text" value={applyLink} onChange={(e) => setApplyLink(e.target.value)} required placeholder="URL or email" className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isRemote} onChange={(e) => setIsRemote(e.target.checked)} className="w-4 h-4 rounded border-border text-primary focus:ring-primary" />
              <span className="text-sm text-text-primary font-medium">Remote-friendly</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={referralAvailable} onChange={(e) => setReferralAvailable(e.target.checked)} className="w-4 h-4 rounded border-border text-primary focus:ring-primary" />
              <span className="text-sm text-text-primary font-medium">I can refer candidates</span>
            </label>
          </div>

          {referralAvailable && (
            <div>
              <label className="block text-sm font-semibold text-text-primary mb-2">Referral Slots</label>
              <input type="number" value={referralSlots} onChange={(e) => setReferralSlots(Number(e.target.value))} min={1} max={50} className="w-32 h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
            </div>
          )}

          <button type="submit" disabled={loading || !companyName || !roleTitle || !description || !applyLink} className="w-full h-12 bg-primary text-white font-semibold rounded-xl hover:bg-primary-hover active:scale-[0.98] transition-all duration-150 disabled:opacity-50">
            {loading ? "Posting..." : "Post Opportunity"}
          </button>
        </form>
      </div>
    </div>
  );
}
