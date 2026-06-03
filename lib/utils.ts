import { type ClassValue, clsx } from "clsx";
import { format, formatDistanceToNow, isAfter, isBefore } from "date-fns";

/**
 * Merge class names with clsx
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * Format a Unix timestamp (ms) to a readable date
 */
export function formatDate(timestamp: number, fmt: string = "MMM d, yyyy") {
  return format(new Date(timestamp), fmt);
}

/**
 * Format a Unix timestamp (ms) to relative time (e.g. "2 hours ago")
 */
export function formatRelativeTime(timestamp: number) {
  return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
}

/**
 * Get time-based greeting
 */
export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

/**
 * Check if an event is upcoming
 */
export function isUpcoming(startDate: number): boolean {
  return isAfter(new Date(startDate), new Date());
}

/**
 * Check if an event has passed
 */
export function isPast(startDate: number): boolean {
  return isBefore(new Date(startDate), new Date());
}

/**
 * Calculate profile completion percentage
 */
export function calculateProfileCompletion(profile: {
  photoUrl?: string | null;
  bio?: string | null;
  currentStatus?: string | null;
  currentCompany?: string | null;
  jobTitle?: string | null;
  industry?: string | null;
  city?: string | null;
  country?: string | null;
  linkedinUrl?: string | null;
  skills?: string[];
}): number {
  const fields = [
    profile.photoUrl,
    profile.bio,
    profile.currentStatus,
    profile.currentCompany,
    profile.jobTitle,
    profile.industry,
    profile.city,
    profile.country,
    profile.linkedinUrl,
    profile.skills && profile.skills.length > 0 ? "has_skills" : null,
  ];

  const filled = fields.filter(Boolean).length;
  return Math.round((filled / fields.length) * 100);
}

/**
 * Generate initials from a name
 */
export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Truncate text to a max length
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "…";
}

/**
 * Format employment type for display
 */
export function formatEmploymentType(type: string): string {
  const map: Record<string, string> = {
    full_time: "Full-time",
    internship: "Internship",
    contract: "Contract",
    part_time: "Part-time",
  };
  return map[type] || type;
}

/**
 * Format current status for display
 */
export function formatStatus(status: string): string {
  const map: Record<string, string> = {
    employed: "Employed",
    entrepreneur: "Entrepreneur",
    freelance: "Freelance",
    higher_studies: "Higher Studies",
    not_working: "Not Working",
  };
  return map[status] || status;
}
