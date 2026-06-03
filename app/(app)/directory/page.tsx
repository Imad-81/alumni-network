"use client";

import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { AlumniCard } from "@/components/alumni/AlumniCard";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import {
  COUNTRIES,
  GRADUATION_YEAR_MAX,
  GRADUATION_YEAR_MIN,
  INDUSTRIES,
  PROGRAMMES,
  SCHOOLS,
} from "@/lib/constants";

type DirectoryProfile = {
  _id: string;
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
};

function toggleValue(value: string, values: string[]) {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
}

export default function DirectoryPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [schoolFilters, setSchoolFilters] = useState<string[]>([]);
  const [programmeFilters, setProgrammeFilters] = useState<string[]>([]);
  const [industryFilters, setIndustryFilters] = useState<string[]>([]);
  const [countryFilters, setCountryFilters] = useState<string[]>([]);
  const [yearMin, setYearMin] = useState(GRADUATION_YEAR_MIN);
  const [yearMax, setYearMax] = useState(GRADUATION_YEAR_MAX);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [referralOnly, setReferralOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [limit, setLimit] = useState(24);

  const profiles = useQuery(api.profiles.listProfiles, {
    searchTerm: searchTerm.trim().length >= 2 ? searchTerm.trim() : undefined,
    schools: schoolFilters.length ? schoolFilters : undefined,
    programmes: programmeFilters.length ? programmeFilters : undefined,
    industries: industryFilters.length ? industryFilters : undefined,
    countries: countryFilters.length ? countryFilters : undefined,
    graduationYearMin: yearMin,
    graduationYearMax: yearMax,
    verifiedOnly: verifiedOnly || undefined,
    referralOnly: referralOnly || undefined,
    limit,
  });

  const activeFilterCount = useMemo(
    () =>
      schoolFilters.length +
      programmeFilters.length +
      industryFilters.length +
      countryFilters.length +
      (yearMin !== GRADUATION_YEAR_MIN || yearMax !== GRADUATION_YEAR_MAX
        ? 1
        : 0) +
      (verifiedOnly ? 1 : 0) +
      (referralOnly ? 1 : 0),
    [
      countryFilters.length,
      industryFilters.length,
      programmeFilters.length,
      referralOnly,
      schoolFilters.length,
      verifiedOnly,
      yearMax,
      yearMin,
    ]
  );

  const clearFilters = () => {
    setSchoolFilters([]);
    setProgrammeFilters([]);
    setIndustryFilters([]);
    setCountryFilters([]);
    setYearMin(GRADUATION_YEAR_MIN);
    setYearMax(GRADUATION_YEAR_MAX);
    setVerifiedOnly(false);
    setReferralOnly(false);
    setLimit(24);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h1 text-text-primary">Alumni Directory</h1>
        <p className="text-body text-text-muted mt-1">
          Search and connect with Woxsen alumni worldwide
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setLimit(24);
            }}
            placeholder="Search by name, company, role, skills..."
            className="w-full h-12 pl-11 pr-4 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>
        <button
          onClick={() => setShowFilters((value) => !value)}
          className={`inline-flex items-center gap-2 px-5 h-12 rounded-xl border font-medium transition-all ${
            showFilters || activeFilterCount > 0
              ? "bg-primary text-white border-primary"
              : "bg-white text-text-muted border-border hover:border-primary/30"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-white/20 text-[10px] font-bold flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-white rounded-xl border border-border p-5"
        >
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-semibold text-text-primary">Filters</h3>
            {activeFilterCount > 0 && (
              <button
                onClick={clearFilters}
                className="text-xs text-primary font-medium hover:underline flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Clear all
              </button>
            )}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <FilterGroup
              label="Graduation Year"
              options={[]}
              selected={[]}
              onToggle={() => undefined}
            >
              <div className="grid grid-cols-2 gap-3">
                <label className="text-xs text-text-muted">
                  From
                  <input
                    type="number"
                    min={GRADUATION_YEAR_MIN}
                    max={yearMax}
                    value={yearMin}
                    onChange={(event) =>
                      setYearMin(
                        Math.min(Number(event.target.value), yearMax)
                      )
                    }
                    className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm text-text-primary focus:outline-none focus:border-primary"
                  />
                </label>
                <label className="text-xs text-text-muted">
                  To
                  <input
                    type="number"
                    min={yearMin}
                    max={GRADUATION_YEAR_MAX}
                    value={yearMax}
                    onChange={(event) =>
                      setYearMax(
                        Math.max(Number(event.target.value), yearMin)
                      )
                    }
                    className="mt-1 w-full h-10 px-3 rounded-lg border border-border text-sm text-text-primary focus:outline-none focus:border-primary"
                  />
                </label>
              </div>
            </FilterGroup>

            <FilterGroup
              label="School"
              options={[...SCHOOLS]}
              selected={schoolFilters}
              onToggle={(value) =>
                setSchoolFilters((current) => toggleValue(value, current))
              }
            />

            <FilterGroup
              label="Programme"
              options={[...PROGRAMMES]}
              selected={programmeFilters}
              onToggle={(value) =>
                setProgrammeFilters((current) => toggleValue(value, current))
              }
            />

            <FilterGroup
              label="Industry"
              options={[...INDUSTRIES]}
              selected={industryFilters}
              onToggle={(value) =>
                setIndustryFilters((current) => toggleValue(value, current))
              }
            />

            <FilterGroup
              label="Country"
              options={[...COUNTRIES]}
              selected={countryFilters}
              onToggle={(value) =>
                setCountryFilters((current) => toggleValue(value, current))
              }
            />

            <div className="space-y-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(event) => setVerifiedOnly(event.target.checked)}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm text-text-primary font-medium">
                  Woxsen Verified only
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={referralOnly}
                  onChange={(event) => setReferralOnly(event.target.checked)}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm text-text-primary font-medium">
                  Open to referrals
                </span>
              </label>
            </div>
          </div>
        </motion.div>
      )}

      <p className="text-sm text-text-muted">
        {profiles ? `${profiles.length} alumni shown` : "Loading..."}
      </p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(profiles as DirectoryProfile[] | undefined)?.map((profile, index) => (
          <AlumniCard
            key={profile._id}
            displayName={profile.displayName}
            username={profile.username}
            photoUrl={profile.photoUrl}
            school={profile.school}
            programme={profile.programme}
            graduationYear={profile.graduationYear}
            jobTitle={profile.jobTitle}
            currentCompany={profile.currentCompany}
            city={profile.city}
            country={profile.country}
            skills={profile.skills}
            verificationStatus={profile.verificationStatus}
            hasOpenReferral={profile.hasOpenReferral}
            index={index}
          />
        ))}
      </div>

      {profiles && profiles.length === limit && (
        <div className="flex justify-center">
          <button
            onClick={() => setLimit((current) => current + 24)}
            className="bg-white text-primary font-semibold border border-primary px-6 h-12 rounded-xl hover:bg-primary-soft transition-all"
          >
            Load more
          </button>
        </div>
      )}

      {profiles && profiles.length === 0 && (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-bg mx-auto mb-4 flex items-center justify-center">
            <Search className="w-7 h-7 text-text-muted" />
          </div>
          <h3 className="text-h3 text-text-primary">No alumni found</h3>
          <p className="text-sm text-text-muted mt-1">
            Try adjusting your search or filters
          </p>
        </div>
      )}
    </div>
  );
}

function FilterGroup({
  label,
  options,
  selected,
  onToggle,
  children,
}: {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
  children?: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs font-semibold text-text-muted mb-2">{label}</p>
      {children ? (
        children
      ) : (
        <div className="max-h-36 overflow-y-auto rounded-lg border border-border p-2 space-y-1">
          {options.map((option) => (
            <label
              key={option}
              className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-bg cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selected.includes(option)}
                onChange={() => onToggle(option)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
              />
              <span className="text-sm text-text-primary">{option}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
