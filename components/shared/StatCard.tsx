"use client";

import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: string;
  className?: string;
}

export function StatCard({ label, value, icon, trend, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "bg-white rounded-xl border border-border p-5 hover:shadow-[0_4px_24px_rgba(0,0,0,0.06)] transition-all duration-200",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-text-muted font-medium mb-1">{label}</p>
          <p className="text-2xl font-semibold text-text-primary">{value}</p>
          {trend && (
            <p className="text-xs text-success font-medium mt-1">{trend}</p>
          )}
        </div>
        {icon && (
          <div className="w-10 h-10 rounded-lg bg-primary-soft flex items-center justify-center text-primary">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
