"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { Badge, getVerificationBadgeVariant } from "@/components/shared/Badge";
import { getInitials, truncate } from "@/lib/utils";
import { motion } from "framer-motion";

interface AlumniCardProps {
  displayName: string;
  username: string;
  photoUrl?: string | null;
  school: string;
  programme: string;
  graduationYear: number;
  jobTitle?: string | null;
  currentCompany?: string | null;
  city?: string | null;
  country?: string | null;
  skills: string[];
  verificationStatus?: string;
  hasOpenReferral?: boolean;
  index?: number;
}

export function AlumniCard({
  displayName,
  username,
  photoUrl,
  school,
  programme,
  graduationYear,
  jobTitle,
  currentCompany,
  city,
  country,
  skills,
  verificationStatus,
  hasOpenReferral = false,
  index = 0,
}: AlumniCardProps) {
  const badgeVariant = verificationStatus
    ? getVerificationBadgeVariant(verificationStatus)
    : null;

  const location = [city, country].filter(Boolean).join(", ");

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
    >
      <Link
        href={`/alumni/${username}`}
        className="block bg-white rounded-2xl border border-border p-6 transition-all duration-200 hover:shadow-[0_8px_32px_rgba(231,75,95,0.12)] hover:border-primary/30 hover:-translate-y-0.5"
      >
        <div className="flex items-start gap-4">
          {/* Photo */}
          {photoUrl ? (
            <Image
              src={photoUrl}
              alt={displayName}
              width={56}
              height={56}
              className="w-14 h-14 rounded-full object-cover border border-border flex-shrink-0"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-primary-soft text-primary flex items-center justify-center text-lg font-semibold flex-shrink-0">
              {getInitials(displayName)}
            </div>
          )}

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-h3 text-text-primary truncate">
                {displayName}
              </h3>
              {badgeVariant && <Badge variant={badgeVariant} />}
              {hasOpenReferral && <Badge variant="hiring" />}
            </div>
            <p className="text-sm text-text-muted mt-0.5">
              Class {graduationYear} · {programme}
            </p>
            <p className="text-xs text-text-muted">{school}</p>
            {(jobTitle || currentCompany) && (
              <p className="text-sm text-text-primary mt-1">
                {jobTitle}
                {jobTitle && currentCompany ? " @ " : ""}
                {currentCompany}
              </p>
            )}
            {location && (
              <p className="text-xs text-text-muted mt-1 flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {location}
              </p>
            )}
          </div>
        </div>

        {/* Skills */}
        {skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {skills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="bg-bg text-text-muted text-xs font-medium px-2.5 py-1 rounded-full"
              >
                {truncate(skill, 20)}
              </span>
            ))}
            {skills.length > 4 && (
              <span className="text-xs text-text-muted font-medium px-2 py-1">
                +{skills.length - 4}
              </span>
            )}
          </div>
        )}
      </Link>
    </motion.div>
  );
}
