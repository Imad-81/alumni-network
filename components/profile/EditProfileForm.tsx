"use client";

import Image from "next/image";
import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { TagInput } from "@/components/shared/TagInput";
import {
  COUNTRIES,
  EMPLOYMENT_STATUSES,
  GRADUATION_YEAR_MAX,
  GRADUATION_YEAR_MIN,
  INDUSTRIES,
  PROGRAMMES,
  SCHOOLS,
} from "@/lib/constants";
import { Save, Upload } from "lucide-react";
import { Doc, Id } from "@/convex/_generated/dataModel";

export function EditProfileForm({ profile }: { profile: Doc<"profiles"> }) {
  const updateProfile = useMutation(api.profiles.updateProfile);
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [displayName, setDisplayName] = useState(profile.displayName ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [school, setSchool] = useState(profile.school ?? "");
  const [programme, setProgramme] = useState(profile.programme ?? "");
  const [specialisation, setSpecialisation] = useState(
    profile.specialisation ?? ""
  );
  const [graduationYear, setGraduationYear] = useState(
    profile.graduationYear ?? 2023
  );
  const [batch, setBatch] = useState(profile.batch ?? "");
  const [rollNumber, setRollNumber] = useState(profile.rollNumber ?? "");
  const [currentStatus, setCurrentStatus] = useState(
    profile.currentStatus ?? ""
  );
  const [currentCompany, setCurrentCompany] = useState(
    profile.currentCompany ?? ""
  );
  const [jobTitle, setJobTitle] = useState(profile.jobTitle ?? "");
  const [industry, setIndustry] = useState(profile.industry ?? "");
  const [city, setCity] = useState(profile.city ?? "");
  const [country, setCountry] = useState(profile.country ?? "");
  const [linkedinUrl, setLinkedinUrl] = useState(profile.linkedinUrl ?? "");
  const [skills, setSkills] = useState<string[]>(profile.skills ?? []);
  const [notifEvents, setNotifEvents] = useState(profile.notifEvents ?? true);
  const [notifJobs, setNotifJobs] = useState(profile.notifJobs ?? false);
  const [notifGeneral, setNotifGeneral] = useState(
    profile.notifGeneral ?? true
  );
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState(profile.photoUrl ?? "");

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Use a JPG, PNG, or WebP image");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Max 5MB");
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      let photoStorageId: Id<"_storage"> | undefined;
      if (photoFile) {
        const url = await generateUploadUrl();
        const result = await fetch(url, {
          method: "POST",
          body: photoFile,
          headers: { "Content-Type": photoFile.type },
        });
        const { storageId } = await result.json();
        photoStorageId = storageId;
      }

      await updateProfile({
        displayName: displayName || undefined,
        bio: bio || undefined,
        school: school || undefined,
        programme: programme || undefined,
        specialisation: specialisation || undefined,
        graduationYear,
        batch: batch || undefined,
        rollNumber: rollNumber || undefined,
        currentStatus:
          (currentStatus as
            | "employed"
            | "entrepreneur"
            | "freelance"
            | "higher_studies"
            | "not_working") || undefined,
        currentCompany: currentCompany || undefined,
        jobTitle: jobTitle || undefined,
        industry: industry || undefined,
        city: city || undefined,
        country: country || undefined,
        linkedinUrl: linkedinUrl || undefined,
        skills,
        photoStorageId,
        notifEvents,
        notifJobs,
        notifGeneral,
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error(error);
      alert("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center gap-4">
        {photoPreview ? (
          <Image
            src={photoPreview}
            alt="Profile preview"
            width={80}
            height={80}
            className="w-20 h-20 rounded-full object-cover border-2 border-border"
            unoptimized={photoPreview.startsWith("blob:")}
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-primary-soft flex items-center justify-center">
            <Upload className="w-6 h-6 text-primary" />
          </div>
        )}
        <label className="cursor-pointer text-primary text-sm font-medium hover:underline">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoChange}
            className="hidden"
          />
          {photoPreview ? "Change" : "Upload"} photo
        </label>
      </div>

      <TextField label="Display Name" value={displayName} onChange={setDisplayName} />
      <div>
        <label className="block text-sm font-semibold text-text-primary mb-2">
          Bio
        </label>
        <textarea
          value={bio}
          onChange={(event) => setBio(event.target.value.slice(0, 300))}
          rows={3}
          className="w-full px-4 py-3 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-none"
        />
        <p className="text-xs text-text-muted text-right mt-1">
          {bio.length}/300
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <SelectField label="School" value={school} onChange={setSchool} options={[...SCHOOLS]} />
        <SelectField label="Programme" value={programme} onChange={setProgramme} options={[...PROGRAMMES]} />
        <TextField label="Specialisation" value={specialisation} onChange={setSpecialisation} />
        <label className="block text-sm font-semibold text-text-primary">
          Graduation Year
          <input
            type="number"
            min={GRADUATION_YEAR_MIN}
            max={GRADUATION_YEAR_MAX}
            value={graduationYear}
            onChange={(event) => setGraduationYear(Number(event.target.value))}
            className="mt-2 w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </label>
        <TextField label="Batch" value={batch} onChange={setBatch} />
        <TextField label="Roll Number" value={rollNumber} onChange={setRollNumber} />
      </div>

      <SelectField
        label="Current Status"
        value={currentStatus}
        onChange={setCurrentStatus}
        options={EMPLOYMENT_STATUSES.map((status) => status.value)}
        labels={Object.fromEntries(
          EMPLOYMENT_STATUSES.map((status) => [status.value, status.label])
        )}
      />

      <div className="grid sm:grid-cols-2 gap-4">
        <TextField label="Company" value={currentCompany} onChange={setCurrentCompany} />
        <TextField label="Job Title" value={jobTitle} onChange={setJobTitle} />
        <SelectField label="Industry" value={industry} onChange={setIndustry} options={[...INDUSTRIES]} />
        <TextField label="City" value={city} onChange={setCity} />
        <SelectField label="Country" value={country} onChange={setCountry} options={[...COUNTRIES]} />
        <TextField label="LinkedIn URL" value={linkedinUrl} onChange={setLinkedinUrl} type="url" />
      </div>

      <div>
        <label className="block text-sm font-semibold text-text-primary mb-2">
          Skills
        </label>
        <TagInput value={skills} onChange={setSkills} />
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-bg/50 p-4">
        <p className="text-sm font-semibold text-text-primary">
          Notification Preferences
        </p>
        <ToggleRow label="University events" checked={notifEvents} onChange={setNotifEvents} />
        <ToggleRow label="Job opportunity alerts" checked={notifJobs} onChange={setNotifJobs} />
        <ToggleRow label="General updates" checked={notifGeneral} onChange={setNotifGeneral} />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-6 h-12 rounded-xl hover:bg-primary-hover active:scale-[0.98] transition-all disabled:opacity-50"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Save className="w-4 h-4" /> Save Changes
            </>
          )}
        </button>
        {success && (
          <span className="text-sm text-success font-medium">
            Saved successfully
          </span>
        )}
      </div>
    </form>
  );
}

function TextField({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block text-sm font-semibold text-text-primary">
      {label}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  labels = {},
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  labels?: Record<string, string>;
}) {
  return (
    <label className="block text-sm font-semibold text-text-primary">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
      >
        <option value="">Select</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {labels[option] ?? option}
          </option>
        ))}
      </select>
    </label>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-4 cursor-pointer">
      <span className="text-sm text-text-muted">{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
      />
    </label>
  );
}
