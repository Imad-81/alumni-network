// ── Woxsen Schools ──
export const SCHOOLS = [
  "School of Architecture",
  "School of Business",
  "School of Design",
  "School of Engineering",
  "School of Law",
  "School of Liberal Arts & Humanities",
  "School of Sciences",
  "School of Technology",
] as const;

// ── Academic Programmes ──
export const PROGRAMMES = [
  "B.Tech",
  "M.Tech",
  "MBA",
  "BBA",
  "B.Des",
  "M.Des",
  "B.Arch",
  "LLB",
  "BA LLB (Hons)",
  "BBA LLB (Hons)",
  "BA",
  "MA",
  "B.Sc",
  "M.Sc",
  "Ph.D",
] as const;

// ── Industries ──
export const INDUSTRIES = [
  "Technology",
  "Finance & Banking",
  "Consulting",
  "Design & Creative",
  "Healthcare",
  "Education",
  "Real Estate",
  "Manufacturing",
  "Retail & E-Commerce",
  "Media & Entertainment",
  "Legal",
  "Government & Public Sector",
  "Non-Profit",
  "Energy & Utilities",
  "Automotive",
  "Telecommunications",
  "Hospitality & Travel",
  "Agriculture",
  "Other",
] as const;

// ── Employment Status ──
export const EMPLOYMENT_STATUSES = [
  { value: "employed", label: "Employed" },
  { value: "entrepreneur", label: "Entrepreneur" },
  { value: "freelance", label: "Freelance" },
  { value: "higher_studies", label: "Higher Studies" },
  { value: "not_working", label: "Not Working" },
] as const;

// ── Employment Types ──
export const EMPLOYMENT_TYPES = [
  { value: "full_time", label: "Full-time" },
  { value: "internship", label: "Internship" },
  { value: "contract", label: "Contract" },
  { value: "part_time", label: "Part-time" },
] as const;

// ── Countries (top list) ──
export const COUNTRIES = [
  "India",
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Germany",
  "Singapore",
  "United Arab Emirates",
  "Netherlands",
  "France",
  "Japan",
  "South Korea",
  "Switzerland",
  "Ireland",
  "New Zealand",
  "Sweden",
  "Denmark",
  "Norway",
  "Finland",
  "Other",
] as const;

// ── Event Types ──
export const EVENT_TYPES = [
  { value: "university", label: "University Event" },
  { value: "community", label: "Community Event" },
] as const;

// ── User Roles ──
export const USER_ROLES = [
  { value: "alumni", label: "Alumni" },
  { value: "management_staff", label: "Management Staff" },
  { value: "admin", label: "Admin" },
] as const;

// ── Verification Statuses ──
export const VERIFICATION_STATUSES = [
  { value: "unverified", label: "Unverified" },
  { value: "email_verified", label: "Email Verified" },
  { value: "woxsen_verified", label: "Woxsen Verified" },
  { value: "management_verified", label: "Management Verified" },
] as const;

// ── Notification Types ──
export const NOTIFICATION_TYPES = [
  "event_new",
  "event_reminder",
  "job_new",
  "badge_granted",
  "rsvp_milestone",
] as const;

// ── Graduation Year Range ──
export const GRADUATION_YEAR_MIN = 2010;
export const GRADUATION_YEAR_MAX = new Date().getFullYear() + 4;

// ── Nav Items ──
export const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard", roles: ["alumni", "management_staff", "admin"] },
  { label: "Directory", href: "/directory", icon: "Users", roles: ["alumni", "management_staff", "admin"] },
  { label: "Events", href: "/events", icon: "Calendar", roles: ["alumni", "management_staff", "admin"] },
  { label: "Jobs Board", href: "/jobs", icon: "Briefcase", roles: ["management_staff", "admin"] },
  { label: "Notifications", href: "/notifications", icon: "Bell", roles: ["alumni", "management_staff", "admin"] },
] as const;

export const ADMIN_NAV_ITEMS = [
  { label: "Overview", href: "/admin", icon: "BarChart3" },
  { label: "Alumni", href: "/admin/alumni", icon: "GraduationCap" },
  { label: "Events", href: "/admin/events", icon: "Calendar" },
  { label: "Broadcast", href: "/admin/broadcast", icon: "Megaphone" },
  { label: "Analytics", href: "/admin/analytics", icon: "TrendingUp" },
  { label: "Management Staff", href: "/admin/staff", icon: "UserCog" },
] as const;
