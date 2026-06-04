"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useQuery, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Badge, getVerificationBadgeVariant } from "@/components/shared/Badge";
import { Drawer } from "@/components/layout/Drawer";
import { EditProfileForm } from "@/components/profile/EditProfileForm";
import { getInitials, formatStatus } from "@/lib/utils";
import { motion } from "framer-motion";
import { MapPin, Briefcase, GraduationCap, Globe, Mail, ArrowLeft, Pencil } from "lucide-react";
import Link from "next/link";

export default function AlumniProfilePage() {
  const params = useParams();
  const username = params.username as string;
  const { isAuthenticated } = useConvexAuth();
  const profile = useQuery(api.profiles.getProfileByUsername, isAuthenticated ? { username } : "skip");
  const myProfile = useQuery(api.profiles.getMyProfile);
  const [editOpen, setEditOpen] = useState(false);

  if (profile === undefined) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-20">
        <h1 className="text-h1 text-text-primary">Profile not found</h1>
        <p className="text-text-muted mt-2">This alumni profile doesn&apos;t exist.</p>
        <Link href="/directory" className="text-primary font-medium mt-4 inline-block hover:underline">
          ← Back to Directory
        </Link>
      </div>
    );
  }

  const badgeVariant = profile.verificationStatus
    ? getVerificationBadgeVariant(profile.verificationStatus)
    : null;
  const location = [profile.city, profile.country].filter(Boolean).join(", ");
  const isOwnProfile = myProfile?.userId === profile.userId;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="max-w-3xl mx-auto space-y-6"
    >
      {/* Back Link */}
      <Link
        href="/directory"
        className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary text-sm font-medium transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Directory
      </Link>

      {isOwnProfile && (
        <button
          type="button"
          onClick={() => setEditOpen(true)}
          className="fixed bottom-24 right-6 z-30 inline-flex items-center gap-2 bg-white text-primary border border-primary font-semibold px-4 h-11 rounded-xl shadow-[0_4px_24px_rgba(0,0,0,0.10)] hover:bg-primary-soft transition-all"
        >
          <Pencil className="w-4 h-4" />
          Edit Profile
        </button>
      )}

      {/* Hero Card */}
      <div className="bg-white rounded-2xl border border-border overflow-hidden shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
        {/* Gradient Header */}
        <div className="h-32 bg-gradient-to-r from-primary to-[#c93a4d] relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent)]" />
        </div>

        <div className="px-8 pb-8 -mt-12 relative">
          {/* Photo */}
          {profile.photoUrl ? (
            <Image
              src={profile.photoUrl}
              alt={profile.displayName}
              width={96}
              height={96}
              className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-primary-soft text-primary flex items-center justify-center text-2xl font-bold border-4 border-white shadow-lg">
              {getInitials(profile.displayName)}
            </div>
          )}

          <div className="mt-4">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-h1 text-text-primary">{profile.displayName}</h1>
              {badgeVariant && <Badge variant={badgeVariant} />}
              {profile.hasOpenReferral && <Badge variant="hiring" />}
            </div>
            <p className="text-text-muted mt-1">
              Class {profile.graduationYear} · {profile.school}
            </p>
            {(profile.jobTitle || profile.currentCompany) && (
              <p className="text-text-primary mt-1 font-medium">
                {profile.jobTitle}
                {profile.jobTitle && profile.currentCompany ? " @ " : ""}
                {profile.currentCompany}
              </p>
            )}
            {location && (
              <p className="text-text-muted text-sm mt-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {location}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* About & Skills */}
      {(profile.bio || profile.skills.length > 0) && (
        <div className="bg-white rounded-2xl border border-border p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-1 h-6 bg-primary rounded-full" />
            <h2 className="text-h3 text-text-primary">About</h2>
          </div>
          {profile.bio && (
            <p className="text-body text-text-muted">{profile.bio}</p>
          )}
          {profile.skills.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {(profile.skills as string[]).map((skill) => (
                <span
                  key={skill}
                  className="bg-primary-soft text-primary text-sm font-medium px-3 py-1 rounded-full"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Career Details */}
      <div className="bg-white rounded-2xl border border-border p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-1 h-6 bg-primary rounded-full" />
          <h2 className="text-h3 text-text-primary">Career</h2>
        </div>
        <div className="space-y-3">
          {profile.currentStatus && (
            <div className="flex items-center gap-3">
              <Briefcase className="w-4 h-4 text-text-muted" />
              <span className="text-sm text-text-primary">
                {formatStatus(profile.currentStatus)}
              </span>
            </div>
          )}
          {profile.industry && (
            <div className="flex items-center gap-3">
              <Globe className="w-4 h-4 text-text-muted" />
              <span className="text-sm text-text-primary">{profile.industry}</span>
            </div>
          )}
        </div>
      </div>

      {/* Education */}
      <div className="bg-white rounded-2xl border border-border p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-1 h-6 bg-primary rounded-full" />
          <h2 className="text-h3 text-text-primary">Education</h2>
        </div>
        <div className="flex items-start gap-3">
          <GraduationCap className="w-5 h-5 text-primary mt-0.5" />
          <div>
            <p className="text-sm font-medium text-text-primary">
              {profile.programme}
              {profile.specialisation ? ` — ${profile.specialisation}` : ""}
            </p>
            <p className="text-sm text-text-muted">
              {profile.school} · Class of {profile.graduationYear}
            </p>
            {profile.batch && (
              <p className="text-xs text-text-muted mt-0.5">
                Batch: {profile.batch}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Contact */}
      {(profile.linkedinUrl || profile.contactEmail) && (
        <div className="bg-white rounded-2xl border border-border p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-1 h-6 bg-primary rounded-full" />
            <h2 className="text-h3 text-text-primary">Contact</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            {profile.linkedinUrl && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-primary text-sm font-medium hover:underline"
              >
                <Globe className="w-4 h-4" />
                LinkedIn Profile
              </a>
            )}
            {profile.contactEmail && (
              <a
                href={`mailto:${profile.contactEmail}`}
                className="inline-flex items-center gap-2 text-primary text-sm font-medium hover:underline"
              >
                <Mail className="w-4 h-4" />
                Email
              </a>
            )}
          </div>
        </div>
      )}

      {isOwnProfile && myProfile && (
        <Drawer
          open={editOpen}
          onClose={() => setEditOpen(false)}
          title="Edit Profile"
          className="max-w-[480px]"
        >
          <EditProfileForm profile={myProfile} />
        </Drawer>
      )}
    </motion.div>
  );
}
