"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatDate, formatEmploymentType } from "@/lib/utils";
import { Badge } from "@/components/shared/Badge";
import { motion } from "framer-motion";
import { Briefcase, MapPin, Globe, Star, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function JobBoardPage() {
  const [statusFilter, setStatusFilter] = useState<"active" | "closed" | "">("");
  const [referralOnly, setReferralOnly] = useState(false);

  const jobs = useQuery(api.jobs.listJobPostings, {
    status: statusFilter ? statusFilter : undefined,
    referralOnly: referralOnly || undefined,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h1 text-text-primary">Jobs & Referral Board</h1>
        <p className="text-body text-text-muted mt-1">
          Job opportunities shared by Woxsen alumni
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-2">
          {[
            { value: "", label: "All" },
            { value: "active", label: "Active" },
            { value: "closed", label: "Closed" },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value as typeof statusFilter)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                statusFilter === tab.value
                  ? "bg-primary text-white"
                  : "bg-white text-text-muted border border-border hover:border-primary/30"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={referralOnly}
            onChange={(e) => setReferralOnly(e.target.checked)}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
          />
          <span className="text-sm text-text-primary font-medium">Referral available</span>
        </label>
      </div>

      {/* Jobs List */}
      <div className="space-y-3">
        {jobs?.map((job, i) => (
          <motion.div
            key={job._id}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <Link
              href={`/jobs/${job._id}`}
              className="block bg-white rounded-xl border border-border p-5 hover:shadow-[0_4px_24px_rgba(0,0,0,0.06)] hover:border-primary/20 transition-all duration-200"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-h3 text-text-primary">{job.roleTitle}</h3>
                    {job.isFeatured && (
                      <span className="text-amber-500"><Star className="w-4 h-4 fill-amber-400" /></span>
                    )}
                    {job.referralAvailable && <Badge variant="hiring" />}
                  </div>
                  <p className="text-sm text-text-muted mt-1">{job.companyName}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-text-muted">
                    <Badge variant="employment_type" label={formatEmploymentType(job.employmentType)} />
                    {job.location && (
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
                    )}
                    {job.isRemote && (
                      <span className="flex items-center gap-1"><Globe className="w-3 h-3" />Remote</span>
                    )}
                  </div>
                </div>
                <div className="text-right flex-shrink-0 ml-4">
                  <p className="text-xs text-text-muted">{formatDate(job.createdAt, "MMM d")}</p>
                  <p className="text-xs text-text-muted mt-1">by {job.alumniName}</p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {jobs && jobs.length === 0 && (
        <div className="text-center py-16">
          <Briefcase className="w-12 h-12 text-text-muted mx-auto mb-3" />
          <h3 className="text-h3 text-text-primary">No job postings</h3>
          <p className="text-sm text-text-muted mt-1">Job postings from alumni will appear here</p>
        </div>
      )}
    </div>
  );
}
