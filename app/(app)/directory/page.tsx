"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { AlumniCard } from "@/components/alumni/AlumniCard";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { SCHOOLS, INDUSTRIES, COUNTRIES } from "@/lib/constants";

export default function DirectoryPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [schoolFilter, setSchoolFilter] = useState("");
  const [industryFilter, setIndustryFilter] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const searchResults = useQuery(
    api.profiles.searchProfiles,
    searchTerm.length >= 2 ? { searchTerm } : "skip"
  );

  const filteredResults = useQuery(
    api.profiles.listProfiles,
    !searchTerm
      ? {
          school: schoolFilter || undefined,
          industry: industryFilter || undefined,
          country: countryFilter || undefined,
          verifiedOnly: verifiedOnly || undefined,
        }
      : "skip"
  );

  const profiles = searchTerm.length >= 2 ? searchResults : filteredResults;
  const hasActiveFilters = schoolFilter || industryFilter || countryFilter || verifiedOnly;

  const clearFilters = () => {
    setSchoolFilter("");
    setIndustryFilter("");
    setCountryFilter("");
    setVerifiedOnly(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-h1 text-text-primary">Alumni Directory</h1>
        <p className="text-body text-text-muted mt-1">
          Search and connect with Woxsen alumni worldwide
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, company, role, skills..."
            className="w-full h-12 pl-11 pr-4 rounded-xl border border-border bg-white text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`inline-flex items-center gap-2 px-5 h-12 rounded-xl border font-medium transition-all ${
            showFilters || hasActiveFilters
              ? "bg-primary text-white border-primary"
              : "bg-white text-text-muted border-border hover:border-primary/30"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {hasActiveFilters && (
            <span className="w-5 h-5 rounded-full bg-white/20 text-[10px] font-bold flex items-center justify-center">
              {[schoolFilter, industryFilter, countryFilter, verifiedOnly].filter(Boolean).length}
            </span>
          )}
        </button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-white rounded-xl border border-border p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-text-primary">Filters</h3>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-xs text-primary font-medium hover:underline flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Clear all
              </button>
            )}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1.5">School</label>
              <select
                value={schoolFilter}
                onChange={(e) => setSchoolFilter(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-border bg-white text-sm text-text-primary focus:outline-none focus:border-primary transition-all"
              >
                <option value="">All Schools</option>
                {SCHOOLS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1.5">Industry</label>
              <select
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-border bg-white text-sm text-text-primary focus:outline-none focus:border-primary transition-all"
              >
                <option value="">All Industries</option>
                {INDUSTRIES.map((i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1.5">Country</label>
              <select
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-border bg-white text-sm text-text-primary focus:outline-none focus:border-primary transition-all"
              >
                <option value="">All Countries</option>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm text-text-primary font-medium">
                  Woxsen Verified only
                </span>
              </label>
            </div>
          </div>
        </motion.div>
      )}

      {/* Results Count */}
      <p className="text-sm text-text-muted">
        {profiles ? `${profiles.length} alumni found` : "Loading..."}
      </p>

      {/* Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {profiles?.map((profile, i) => (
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
            index={i}
          />
        ))}
      </div>

      {/* Empty State */}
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
