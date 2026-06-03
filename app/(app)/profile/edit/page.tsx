"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { EditProfileForm } from "@/components/profile/EditProfileForm";
import { ArrowLeft } from "lucide-react";

export default function EditProfilePage() {
  const profile = useQuery(api.profiles.getMyProfile);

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
        <Link
          href="/onboarding"
          className="text-primary font-medium mt-4 inline-block hover:underline"
        >
          Complete onboarding
        </Link>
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
        <h1 className="text-h2 text-text-primary mb-6">Edit Profile</h1>
        <EditProfileForm profile={profile} />
      </div>
    </div>
  );
}
