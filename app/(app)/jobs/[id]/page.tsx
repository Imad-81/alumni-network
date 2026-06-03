"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { formatDate, formatEmploymentType } from "@/lib/utils";
import { Badge } from "@/components/shared/Badge";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, Globe, ExternalLink, Star, Mail, Flag } from "lucide-react";
import Link from "next/link";

export default function JobDetailPage() {
  const params = useParams();
  const jobId = params.id as string;
  const job = useQuery(api.jobs.getJobPosting, { jobId: jobId as Id<"jobPostings"> });
  const toggleFeatured = useMutation(api.jobs.toggleFeatured);
  const toggleFollowUp = useMutation(api.jobs.toggleFollowUp);
  const closeJob = useMutation(api.jobs.closeJobPosting);

  if (job === undefined) return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" /></div>;
  if (!job) return <div className="text-center py-20"><h1 className="text-h1">Not found</h1></div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto space-y-6">
      <Link href="/jobs" className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary text-sm font-medium"><ArrowLeft className="w-4 h-4" /> Back to Board</Link>

      <div className="bg-white rounded-2xl border border-border p-8 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-h1 text-text-primary">{job.roleTitle}</h1>
              {job.isFeatured && <Star className="w-5 h-5 text-amber-400 fill-amber-400" />}
              {job.referralAvailable && <Badge variant="hiring" />}
            </div>
            <p className="text-text-muted mt-1">{job.companyName}</p>
          </div>
          <Badge variant="employment_type" label={formatEmploymentType(job.employmentType)} />
        </div>

        <div className="flex flex-wrap gap-3 text-sm text-text-muted mb-6">
          {job.location && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{job.location}</span>}
          {job.isRemote && <span className="flex items-center gap-1 text-blue-600"><Globe className="w-4 h-4" />Remote</span>}
          <span>Posted {formatDate(job.createdAt)}</span>
          {job.referralAvailable && job.referralSlots && <span className="text-success">{job.referralSlots} referral slots</span>}
        </div>

        <div className="text-body text-text-muted whitespace-pre-wrap mb-6">{job.description}</div>

        {job.skillsRequired.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-text-primary mb-2">Skills Required</h3>
            <div className="flex flex-wrap gap-2">{(job.skillsRequired as string[]).map((s) => <span key={s} className="bg-bg text-text-muted text-xs font-medium px-2.5 py-1 rounded-full">{s}</span>)}</div>
          </div>
        )}

        {job.applyLink && (
          <a href={job.applyLink.startsWith("http") ? job.applyLink : `mailto:${job.applyLink}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-6 h-12 rounded-xl hover:bg-primary-hover transition-all">
            Apply Now <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>

      {/* Alumni Info */}
      <div className="bg-white rounded-2xl border border-border p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
        <div className="flex items-center gap-3 mb-4"><div className="w-1 h-6 bg-primary rounded-full" /><h2 className="text-h3 text-text-primary">Posted By</h2></div>
        <div className="flex items-center gap-3">
          {job.alumniPhotoUrl ? <Image src={job.alumniPhotoUrl} alt={job.alumniName ?? "Alumni"} width={40} height={40} className="w-10 h-10 rounded-full object-cover" /> : <div className="w-10 h-10 rounded-full bg-primary-soft text-primary flex items-center justify-center font-semibold text-sm">{job.alumniName?.[0]}</div>}
          <div>
            <Link href={`/alumni/${job.alumniUsername}`} className="text-sm font-medium text-primary hover:underline">{job.alumniName}</Link>
            {job.alumniEmail && <p className="text-xs text-text-muted flex items-center gap-1"><Mail className="w-3 h-3" />{job.alumniEmail}</p>}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button onClick={() => toggleFeatured({ jobId: jobId as Id<"jobPostings"> })} className="px-4 h-10 rounded-xl border border-border text-sm font-medium text-text-muted hover:border-primary/30 transition-all">
          <span className="inline-flex items-center gap-2"><Star className="w-4 h-4" /> {job.isFeatured ? "Unfeature" : "Feature"}</span>
        </button>
        <button onClick={() => toggleFollowUp({ jobId: jobId as Id<"jobPostings"> })} className="px-4 h-10 rounded-xl border border-border text-sm font-medium text-text-muted hover:border-primary/30 transition-all">
          <span className="inline-flex items-center gap-2"><Flag className="w-4 h-4" /> {job.followUp ? "Clear Follow-up" : "Flag Follow-up"}</span>
        </button>
        {job.status === "active" && (
          <button onClick={() => closeJob({ jobId: jobId as Id<"jobPostings"> })} className="px-4 h-10 rounded-xl bg-destructive-soft text-destructive text-sm font-medium hover:bg-destructive/10 transition-all">
            Close Posting
          </button>
        )}
      </div>
    </motion.div>
  );
}
