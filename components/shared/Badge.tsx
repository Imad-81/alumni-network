"use client";

import { cn } from "@/lib/utils";
import { ShieldCheck, CheckCircle, BadgeCheck } from "lucide-react";

type BadgeVariant =
  | "woxsen_verified"
  | "email_verified"
  | "management_verified"
  | "hiring"
  | "role_alumni"
  | "role_management"
  | "role_admin"
  | "employment_type";

interface BadgeProps {
  variant: BadgeVariant;
  label?: string;
  className?: string;
}

const badgeConfig: Record<
  BadgeVariant,
  { className: string; icon?: React.ReactNode; defaultLabel: string }
> = {
  woxsen_verified: {
    className:
      "bg-primary-soft text-primary border border-primary/20",
    icon: <ShieldCheck className="w-3.5 h-3.5" />,
    defaultLabel: "Woxsen Verified",
  },
  email_verified: {
    className: "bg-success-soft text-success border border-success/20",
    icon: <CheckCircle className="w-3.5 h-3.5" />,
    defaultLabel: "Verified",
  },
  management_verified: {
    className: "bg-purple-50 text-purple-700 border border-purple-200",
    icon: <BadgeCheck className="w-3.5 h-3.5" />,
    defaultLabel: "Management Staff",
  },
  hiring: {
    className: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    icon: null,
    defaultLabel: "🟢 Hiring",
  },
  role_alumni: {
    className: "bg-bg text-text-muted",
    icon: null,
    defaultLabel: "Alumni",
  },
  role_management: {
    className: "bg-purple-50 text-purple-700",
    icon: null,
    defaultLabel: "Management Staff",
  },
  role_admin: {
    className: "bg-amber-50 text-amber-700",
    icon: null,
    defaultLabel: "Admin",
  },
  employment_type: {
    className: "bg-bg text-text-muted",
    icon: null,
    defaultLabel: "",
  },
};

export function Badge({ variant, label, className }: BadgeProps) {
  const config = badgeConfig[variant];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap",
        config.className,
        className
      )}
    >
      {config.icon}
      {label ?? config.defaultLabel}
    </span>
  );
}

/**
 * Returns the appropriate badge variant for a verification status.
 */
export function getVerificationBadgeVariant(
  status: string
): BadgeVariant | null {
  switch (status) {
    case "woxsen_verified":
      return "woxsen_verified";
    case "email_verified":
      return "email_verified";
    case "management_verified":
      return "management_verified";
    default:
      return null;
  }
}
