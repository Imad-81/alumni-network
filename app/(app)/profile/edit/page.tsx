"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { TagInput } from "@/components/shared/TagInput";
import { SCHOOLS, PROGRAMMES, INDUSTRIES, EMPLOYMENT_STATUSES, COUNTRIES } from "@/lib/constants";
import { Save, Upload, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Id } from "@/convex/_generated/dataModel";

export default function EditProfilePage() {
  const profile = useQuery(api.profiles.getMyProfile);
  const updateProfile = useMutation(api.profiles.updateProfile);
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [school, setSchool] = useState("");
  const [programme, setProgramme] = useState("");
  const [specialisation, setSpecialisation] = useState("");
  const [graduationYear, setGraduationYear] = useState(2023);
  const [currentStatus, setCurrentStatus] = useState("");
  const [currentCompany, setCurrentCompany] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [industry, setIndustry] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName ?? "");
      setBio(profile.bio ?? "");
      setSchool(profile.school ?? "");
      setProgramme(profile.programme ?? "");
      setSpecialisation(profile.specialisation ?? "");
      setGraduationYear(profile.graduationYear ?? 2023);
      setCurrentStatus(profile.currentStatus ?? "");
      setCurrentCompany(profile.currentCompany ?? "");
      setJobTitle(profile.jobTitle ?? "");
      setIndustry(profile.industry ?? "");
      setCity(profile.city ?? "");
      setCountry(profile.country ?? "");
      setLinkedinUrl(profile.linkedinUrl ?? "");
      setSkills(profile.skills ?? []);
      if (profile.photoUrl) setPhotoPreview(profile.photoUrl);
    }
  }, [profile]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { alert("Max 5MB"); return; }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let photoStorageId: Id<"_storage"> | undefined;
      if (photoFile) {
        const url = await generateUploadUrl();
        const result = await fetch(url, { method: "POST", body: photoFile, headers: { "Content-Type": photoFile.type } });
        const { storageId } = await result.json();
        photoStorageId = storageId;
      }

      await updateProfile({
        displayName: displayName || undefined,
        bio: bio || undefined,
        school: school || undefined,
        programme: programme || undefined,
        specialisation: specialisation || undefined,
        graduationYear: graduationYear || undefined,
        currentStatus: (currentStatus as "employed" | "entrepreneur" | "freelance" | "higher_studies" | "not_working") || undefined,
        currentCompany: currentCompany || undefined,
        jobTitle: jobTitle || undefined,
        industry: industry || undefined,
        city: city || undefined,
        country: country || undefined,
        linkedinUrl: linkedinUrl || undefined,
        skills,
        photoStorageId,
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

  if (!profile) return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-text-muted hover:text-text-primary text-sm font-medium"><ArrowLeft className="w-4 h-4" /> Back</Link>

      <div className="bg-white rounded-2xl border border-border p-8 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
        <h1 className="text-h2 text-text-primary mb-6">Edit Profile</h1>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Photo */}
          <div className="flex items-center gap-4">
            {photoPreview ? <img src={photoPreview} alt="Preview" className="w-20 h-20 rounded-full object-cover border-2 border-border" /> : <div className="w-20 h-20 rounded-full bg-primary-soft flex items-center justify-center"><Upload className="w-6 h-6 text-primary" /></div>}
            <label className="cursor-pointer text-primary text-sm font-medium hover:underline"><input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />{photoPreview ? "Change" : "Upload"} photo</label>
          </div>

          <div><label className="block text-sm font-semibold text-text-primary mb-2">Display Name</label><input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" /></div>

          <div><label className="block text-sm font-semibold text-text-primary mb-2">Bio</label><textarea value={bio} onChange={(e) => setBio(e.target.value.slice(0, 300))} rows={3} className="w-full px-4 py-3 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-none" /><p className="text-xs text-text-muted text-right mt-1">{bio.length}/300</p></div>

          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-semibold text-text-primary mb-2">School</label><select value={school} onChange={(e) => setSchool(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"><option value="">Select</option>{SCHOOLS.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
            <div><label className="block text-sm font-semibold text-text-primary mb-2">Programme</label><select value={programme} onChange={(e) => setProgramme(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"><option value="">Select</option>{PROGRAMMES.map((p) => <option key={p} value={p}>{p}</option>)}</select></div>
          </div>

          <div><label className="block text-sm font-semibold text-text-primary mb-2">Current Status</label><select value={currentStatus} onChange={(e) => setCurrentStatus(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"><option value="">Select</option>{EMPLOYMENT_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>

          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-semibold text-text-primary mb-2">Company</label><input type="text" value={currentCompany} onChange={(e) => setCurrentCompany(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" /></div>
            <div><label className="block text-sm font-semibold text-text-primary mb-2">Job Title</label><input type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" /></div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-semibold text-text-primary mb-2">City</label><input type="text" value={city} onChange={(e) => setCity(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" /></div>
            <div><label className="block text-sm font-semibold text-text-primary mb-2">Country</label><select value={country} onChange={(e) => setCountry(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"><option value="">Select</option>{COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
          </div>

          <div><label className="block text-sm font-semibold text-text-primary mb-2">LinkedIn URL</label><input type="url" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" /></div>

          <div><label className="block text-sm font-semibold text-text-primary mb-2">Skills</label><TagInput value={skills} onChange={setSkills} /></div>

          <div className="flex items-center gap-3">
            <button type="submit" disabled={loading} className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-6 h-12 rounded-xl hover:bg-primary-hover active:scale-[0.98] transition-all disabled:opacity-50">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save className="w-4 h-4" /> Save Changes</>}
            </button>
            {success && <span className="text-sm text-success font-medium">✓ Saved successfully</span>}
          </div>
        </form>
      </div>
    </div>
  );
}
