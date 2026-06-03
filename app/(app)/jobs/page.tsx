"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatDate, formatEmploymentType } from "@/lib/utils";
import { Badge } from "@/components/shared/Badge";
import { EMPLOYMENT_TYPES, INDUSTRIES } from "@/lib/constants";
import { Archive, Briefcase, Flag, Globe, MapPin, Star } from "lucide-react";
import { Doc } from "@/convex/_generated/dataModel";

type BoardJob = Doc<"jobPostings"> & {
  alumniName?: string;
  alumniIndustry?: string;
};

export default function JobBoardPage() {
  const [statusFilter, setStatusFilter] =
    useState<"active" | "closed" | "expired" | "">("active");
  const [employmentType, setEmploymentType] = useState("");
  const [industry, setIndustry] = useState("");
  const [sortBy, setSortBy] =
    useState<"createdAt" | "expiresAt" | "companyName">("createdAt");
  const [referralOnly, setReferralOnly] = useState(false);
  const archiveExpired = useMutation(api.jobs.archiveExpiredPosts);

  const jobs = useQuery(api.jobs.listJobPostings, {
    status: statusFilter || undefined,
    employmentType: employmentType
      ? (employmentType as "full_time" | "internship" | "contract" | "part_time")
      : undefined,
    referralOnly: referralOnly || undefined,
    industry: industry || undefined,
    sortBy,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-h1 text-text-primary">Jobs & Referral Board</h1>
          <p className="text-body text-text-muted mt-1">
            Job opportunities shared by Woxsen alumni
          </p>
        </div>
        <button
          onClick={() => archiveExpired({})}
          className="inline-flex items-center gap-2 bg-white text-text-muted border border-border font-medium px-4 h-10 rounded-xl hover:border-primary/30 transition-all text-sm"
        >
          <Archive className="w-4 h-4" />
          Archive expired
        </button>
      </div>

      <div className="bg-white rounded-xl border border-border p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { value: "", label: "All" },
            { value: "active", label: "Active" },
            { value: "closed", label: "Closed" },
            { value: "expired", label: "Expired" },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value as typeof statusFilter)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                statusFilter === tab.value
                  ? "bg-primary text-white"
                  : "bg-bg text-text-muted hover:bg-border"
              }`}
            >
              {tab.label}
            </button>
          ))}
          <label className="flex items-center gap-2 cursor-pointer ml-2">
            <input
              type="checkbox"
              checked={referralOnly}
              onChange={(event) => setReferralOnly(event.target.checked)}
              className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
            />
            <span className="text-sm text-text-primary font-medium">
              Referral available
            </span>
          </label>
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          <Select
            label="Employment Type"
            value={employmentType}
            onChange={setEmploymentType}
            options={EMPLOYMENT_TYPES.map((type) => ({
              value: type.value,
              label: type.label,
            }))}
          />
          <Select
            label="Alumni Industry"
            value={industry}
            onChange={setIndustry}
            options={INDUSTRIES.map((item) => ({ value: item, label: item }))}
          />
          <Select
            label="Sort"
            value={sortBy}
            onChange={(value) =>
              setSortBy(value as "createdAt" | "expiresAt" | "companyName")
            }
            options={[
              { value: "createdAt", label: "Date posted" },
              { value: "expiresAt", label: "Expiry" },
              { value: "companyName", label: "Company" },
            ]}
          />
        </div>
      </div>

      <div className="space-y-3">
        {(jobs as BoardJob[] | undefined)?.map((job) => (
          <Link
            key={job._id}
            href={`/jobs/${job._id}`}
            className="block bg-white rounded-xl border border-border p-5 hover:shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:border-primary/20 transition-all duration-200"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-h3 text-text-primary">{job.roleTitle}</h3>
                  {job.isFeatured && (
                    <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                  )}
                  {job.followUp && <Flag className="w-4 h-4 text-primary" />}
                  {job.referralAvailable && <Badge variant="hiring" />}
                </div>
                <p className="text-sm text-text-muted mt-1">
                  {job.companyName}
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-text-muted">
                  <Badge
                    variant="employment_type"
                    label={formatEmploymentType(job.employmentType)}
                  />
                  <span className="capitalize">{job.status}</span>
                  {job.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {job.location}
                    </span>
                  )}
                  {job.isRemote && (
                    <span className="flex items-center gap-1">
                      <Globe className="w-3 h-3" />
                      Remote
                    </span>
                  )}
                  {job.expiresAt && (
                    <span>Expires {formatDate(job.expiresAt)}</span>
                  )}
                </div>
              </div>
              <div className="text-right flex-shrink-0 ml-4">
                <p className="text-xs text-text-muted">
                  {formatDate(job.createdAt, "MMM d")}
                </p>
                <p className="text-xs text-text-muted mt-1">
                  by {job.alumniName}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {jobs && jobs.length === 0 && (
        <div className="text-center py-16">
          <Briefcase className="w-12 h-12 text-text-muted mx-auto mb-3" />
          <h3 className="text-h3 text-text-primary">No job postings</h3>
          <p className="text-sm text-text-muted mt-1">
            Job postings from alumni will appear here
          </p>
        </div>
      )}
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <label className="text-xs font-medium text-text-muted">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full h-10 px-3 rounded-lg border border-border bg-white text-sm text-text-primary focus:outline-none focus:border-primary"
      >
        <option value="">Any</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
