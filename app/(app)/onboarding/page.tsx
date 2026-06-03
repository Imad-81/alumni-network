"use client";

/* eslint-disable react-hooks/set-state-in-effect */

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion, AnimatePresence } from "framer-motion";
import { TagInput } from "@/components/shared/TagInput";
import { SCHOOLS, PROGRAMMES, INDUSTRIES, EMPLOYMENT_STATUSES, COUNTRIES, GRADUATION_YEAR_MIN, GRADUATION_YEAR_MAX } from "@/lib/constants";
import { ArrowRight, ArrowLeft, Check, Upload, GraduationCap, Briefcase, User } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

const steps = [
  { title: "Academic History", icon: GraduationCap, description: "Tell us about your time at Woxsen" },
  { title: "Professional Profile", icon: Briefcase, description: "Where are you now in your career?" },
  { title: "Bio & Preferences", icon: User, description: "Add your personal touch" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { isLoaded: clerkLoaded, user: clerkUser } = useUser();
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const createProfile = useMutation(api.profiles.createProfile);
  const ensureCurrentUser = useMutation(api.users.ensureCurrentUser);
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const saveOnboardingDraft = useMutation(api.profiles.saveOnboardingDraft);
  const draft = useQuery(
    api.profiles.getMyOnboardingDraft,
    isAuthenticated ? {} : "skip"
  );

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [accountReady, setAccountReady] = useState(false);
  const [accountError, setAccountError] = useState("");

  // Step 1 — Academic
  const [graduationYear, setGraduationYear] = useState<number>(2023);
  const [school, setSchool] = useState("");
  const [programme, setProgramme] = useState("");
  const [specialisation, setSpecialisation] = useState("");
  const [batch, setBatch] = useState("");
  const [rollNumber, setRollNumber] = useState("");

  // Step 2 — Professional
  const [currentStatus, setCurrentStatus] = useState("");
  const [currentCompany, setCurrentCompany] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [industry, setIndustry] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");

  // Step 3 — Bio
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>("");
  const [notifEvents, setNotifEvents] = useState(true);
  const [notifJobs, setNotifJobs] = useState(false);
  const [notifGeneral, setNotifGeneral] = useState(true);

  const clerkEmail =
    clerkUser?.primaryEmailAddress?.emailAddress ??
    clerkUser?.emailAddresses[0]?.emailAddress;
  const clerkEmailVerified =
    clerkUser?.primaryEmailAddress?.verification?.status === "verified";

  useEffect(() => {
    if (
      !isAuthenticated ||
      !clerkLoaded ||
      accountReady ||
      accountError
    ) {
      return;
    }

    let cancelled = false;

    ensureCurrentUser({
      email: clerkEmail,
      emailVerified: clerkEmailVerified,
    })
      .then(() => {
        if (!cancelled) setAccountReady(true);
      })
      .catch((error) => {
        console.error("Account setup failed:", error);
        if (!cancelled) {
          setAccountError("Could not connect your Clerk session to Convex.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    accountError,
    accountReady,
    clerkEmail,
    clerkEmailVerified,
    clerkLoaded,
    ensureCurrentUser,
    isAuthenticated,
  ]);

  useEffect(() => {
    if (!draft || draftLoaded) return;
    const data = draft.data as Partial<{
      graduationYear: number;
      school: string;
      programme: string;
      specialisation: string;
      batch: string;
      rollNumber: string;
      currentStatus: string;
      currentCompany: string;
      jobTitle: string;
      industry: string;
      city: string;
      country: string;
      linkedinUrl: string;
      bio: string;
      skills: string[];
      notifEvents: boolean;
      notifJobs: boolean;
      notifGeneral: boolean;
    }>;

    setStep(draft.step);
    setGraduationYear(data.graduationYear ?? 2023);
    setSchool(data.school ?? "");
    setProgramme(data.programme ?? "");
    setSpecialisation(data.specialisation ?? "");
    setBatch(data.batch ?? "");
    setRollNumber(data.rollNumber ?? "");
    setCurrentStatus(data.currentStatus ?? "");
    setCurrentCompany(data.currentCompany ?? "");
    setJobTitle(data.jobTitle ?? "");
    setIndustry(data.industry ?? "");
    setCity(data.city ?? "");
    setCountry(data.country ?? "");
    setLinkedinUrl(data.linkedinUrl ?? "");
    setBio(data.bio ?? "");
    setSkills(data.skills ?? []);
    setNotifEvents(data.notifEvents ?? true);
    setNotifJobs(data.notifJobs ?? false);
    setNotifGeneral(data.notifGeneral ?? true);
    setDraftLoaded(true);
  }, [draft, draftLoaded]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Use a JPG, PNG, or WebP image");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Photo must be under 5MB");
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const generateUsername = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 20) + Math.floor(Math.random() * 1000);
  };

  const draftData = () => ({
    graduationYear,
    school,
    programme,
    specialisation,
    batch,
    rollNumber,
    currentStatus,
    currentCompany,
    jobTitle,
    industry,
    city,
    country,
    linkedinUrl,
    bio,
    skills,
    notifEvents,
    notifJobs,
    notifGeneral,
  });

  const persistDraft = async (nextStep: number) => {
    if (!accountReady) return;

    await saveOnboardingDraft({
      step: nextStep,
      data: draftData(),
    });
  };

  const handleSubmit = async () => {
    if (!school || !programme) return;
    if (!accountReady) {
      alert("Please wait for account setup to finish, then try again.");
      return;
    }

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

      const displayName =
        `${clerkUser?.firstName ?? ""} ${clerkUser?.lastName ?? ""}`.trim() ||
        "Alumni";
      const username = generateUsername(displayName);

      await createProfile({
        displayName,
        username,
        graduationYear,
        school,
        programme,
        specialisation: specialisation || undefined,
        batch: batch || undefined,
        rollNumber: rollNumber || undefined,
        currentStatus: (currentStatus as "employed" | "entrepreneur" | "freelance" | "higher_studies" | "not_working") || undefined,
        currentCompany: currentCompany || undefined,
        jobTitle: jobTitle || undefined,
        industry: industry || undefined,
        city: city || undefined,
        country: country || undefined,
        linkedinUrl: linkedinUrl || undefined,
        bio: bio || undefined,
        skills: skills.length > 0 ? skills : undefined,
        photoStorageId,
        notifEvents,
        notifJobs,
        notifGeneral,
      });

      router.push("/dashboard");
    } catch (error) {
      console.error("Profile creation failed:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const canProceedStep1 = school && programme && graduationYear;
  const goNext = async () => {
    if (step < 2) {
      const nextStep = step + 1;
      await persistDraft(nextStep);
      setStep(nextStep);
    }
    else handleSubmit();
  };

  const goBack = async () => {
    if (step > 0) {
      const nextStep = step - 1;
      await persistDraft(nextStep);
      setStep(nextStep);
    }
  };

  if (authLoading || (isAuthenticated && !accountReady && !accountError)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-soft/40 via-bg to-white flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-soft/40 via-bg to-white flex items-center justify-center px-4">
        <div className="max-w-md bg-white rounded-2xl border border-border p-8 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <h1 className="text-h2 text-text-primary">Session still connecting</h1>
          <p className="text-text-muted mt-2">
            Clerk is signed in, but Convex has not accepted the session token
            yet.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex items-center justify-center h-11 px-5 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-colors"
          >
            Refresh Session
          </button>
        </div>
      </div>
    );
  }

  if (accountError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-soft/40 via-bg to-white flex items-center justify-center px-4">
        <div className="max-w-md bg-white rounded-2xl border border-border p-8 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <h1 className="text-h2 text-text-primary">Account setup failed</h1>
          <p className="text-text-muted mt-2">
            Your Clerk session is active, but Convex could not verify it yet.
          </p>
          <button
            type="button"
            onClick={() => {
              setAccountError("");
              setAccountReady(false);
            }}
            className="mt-6 inline-flex items-center justify-center h-11 px-5 rounded-xl bg-primary text-white font-semibold hover:bg-primary-hover transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-soft/40 via-bg to-white flex flex-col">
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-2xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-3">
            {steps.map((s, i) => (
              <div key={s.title} className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                    i <= step
                      ? "bg-primary text-white"
                      : "bg-border text-text-muted"
                  }`}
                >
                  {i < step ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                <span className="hidden sm:inline text-sm font-medium text-text-primary">
                  {s.title}
                </span>
                {i < steps.length - 1 && (
                  <div
                    className={`w-8 sm:w-16 h-0.5 rounded-full mx-2 transition-colors ${
                      i < step ? "bg-primary" : "bg-border"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Step Content */}
      <div className="flex-1 flex items-center justify-center pt-24 pb-8 px-4">
        <div className="w-full max-w-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-2xl border border-border shadow-[0_4px_24px_rgba(0,0,0,0.06)] p-8"
            >
              {/* Step Header */}
              <div className="mb-8">
                <div className="w-12 h-12 rounded-xl bg-primary-soft flex items-center justify-center mb-4">
                  {(() => {
                    const StepIcon = steps[step].icon;
                    return <StepIcon className="w-6 h-6 text-primary" />;
                  })()}
                </div>
                <h1 className="text-h2 text-text-primary">{steps[step].title}</h1>
                <p className="text-body text-text-muted mt-1">{steps[step].description}</p>
              </div>

              {/* ── Step 1: Academic ── */}
              {step === 0 && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-text-primary mb-2">
                      Graduation Year <span className="text-primary">*</span>
                    </label>
                    <select
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(Number(e.target.value))}
                      className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    >
                      {Array.from(
                        { length: GRADUATION_YEAR_MAX - GRADUATION_YEAR_MIN + 1 },
                        (_, i) => GRADUATION_YEAR_MAX - i
                      ).map((y) => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text-primary mb-2">
                      School <span className="text-primary">*</span>
                    </label>
                    <select
                      value={school}
                      onChange={(e) => setSchool(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    >
                      <option value="">Select your school</option>
                      {SCHOOLS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text-primary mb-2">
                      Programme <span className="text-primary">*</span>
                    </label>
                    <select
                      value={programme}
                      onChange={(e) => setProgramme(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    >
                      <option value="">Select your programme</option>
                      {PROGRAMMES.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text-primary mb-2">
                      Specialisation
                    </label>
                    <input
                      type="text"
                      value={specialisation}
                      onChange={(e) => setSpecialisation(e.target.value)}
                      placeholder="e.g. Computer Science"
                      className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-text-primary mb-2">
                        Batch
                      </label>
                      <input
                        type="text"
                        value={batch}
                        onChange={(e) => setBatch(e.target.value)}
                        placeholder="e.g. 2019–2023"
                        className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-text-primary mb-2">
                        Roll Number
                      </label>
                      <input
                        type="text"
                        value={rollNumber}
                        onChange={(e) => setRollNumber(e.target.value)}
                        placeholder="For verification"
                        className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ── Step 2: Professional ── */}
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-text-primary mb-2">
                      Current Status
                    </label>
                    <select
                      value={currentStatus}
                      onChange={(e) => setCurrentStatus(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    >
                      <option value="">Select status</option>
                      {EMPLOYMENT_STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-text-primary mb-2">
                        Company
                      </label>
                      <input
                        type="text"
                        value={currentCompany}
                        onChange={(e) => setCurrentCompany(e.target.value)}
                        placeholder="Company name"
                        className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-text-primary mb-2">
                        Job Title
                      </label>
                      <input
                        type="text"
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        placeholder="Your role"
                        className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text-primary mb-2">
                      Industry
                    </label>
                    <select
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    >
                      <option value="">Select industry</option>
                      {INDUSTRIES.map((i) => (
                        <option key={i} value={i}>{i}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-text-primary mb-2">
                        City
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Current city"
                        className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-text-primary mb-2">
                        Country
                      </label>
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                      >
                        <option value="">Select country</option>
                        {COUNTRIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text-primary mb-2">
                      LinkedIn URL
                    </label>
                    <input
                      type="url"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/..."
                      className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                  </div>
                </div>
              )}

              {/* ── Step 3: Bio ── */}
              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-text-primary mb-2">
                      Profile Photo
                    </label>
                    <div className="flex items-center gap-4">
                      {photoPreview ? (
                        <Image
                          src={photoPreview}
                          alt="Preview"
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
                      <div>
                        <label className="cursor-pointer inline-flex items-center gap-2 text-primary text-sm font-medium hover:underline">
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handlePhotoChange}
                            className="hidden"
                          />
                          {photoPreview ? "Change photo" : "Upload photo"}
                        </label>
                        <p className="text-xs text-text-muted mt-1">
                          JPG, PNG or WebP · Max 5MB
                        </p>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text-primary mb-2">
                      Bio
                    </label>
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value.slice(0, 300))}
                      placeholder="Tell us a bit about yourself..."
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                    />
                    <p className="text-xs text-text-muted text-right mt-1">
                      {bio.length}/300
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-text-primary mb-2">
                      Skills
                    </label>
                    <TagInput
                      value={skills}
                      onChange={setSkills}
                      placeholder="Type a skill and press Enter"
                      maxTags={10}
                    />
                  </div>
                  <div className="space-y-3 rounded-xl border border-border bg-bg/50 p-4">
                    <p className="text-sm font-semibold text-text-primary">
                      Notification Preferences
                    </p>
                    <ToggleRow
                      label="University events"
                      checked={notifEvents}
                      onChange={setNotifEvents}
                    />
                    <ToggleRow
                      label="General platform updates"
                      checked={notifGeneral}
                      onChange={setNotifGeneral}
                    />
                    <ToggleRow
                      label="Job opportunity alerts"
                      checked={notifJobs}
                      onChange={setNotifJobs}
                    />
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
                {step > 0 ? (
                  <button
                    onClick={goBack}
                    className="flex items-center gap-2 text-text-muted hover:text-text-primary font-medium px-4 h-10 rounded-lg transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-3">
                  {step > 0 && step < 2 && (
                    <button
                      onClick={async () => {
                        await persistDraft(2);
                        setStep(2);
                      }}
                      className="text-text-muted hover:text-text-primary text-sm font-medium transition-colors"
                    >
                      Skip for now
                    </button>
                  )}
                  <button
                    onClick={goNext}
                    disabled={
                      (step === 0 && !canProceedStep1) ||
                      loading ||
                      !accountReady
                    }
                    className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-6 h-12 rounded-xl hover:bg-primary-hover active:scale-[0.98] transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : step < 2 ? (
                      <>
                        Next
                        <ArrowRight className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        Complete Setup
                        <Check className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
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
