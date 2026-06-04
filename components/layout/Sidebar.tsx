"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/lib/constants";
import {
  LayoutDashboard,
  Users,
  Calendar,
  Briefcase,
  Bell,
  GraduationCap,
  Settings,
  Shield,
  LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  Users,
  Calendar,
  Briefcase,
  Bell,
};

export function Sidebar() {
  const pathname = usePathname();
  const { user: clerkUser } = useUser();
  const currentUser = useQuery(api.users.getCurrentUser);
  const profile = useQuery(api.profiles.getMyProfile);
  const unreadCount = useQuery(api.notifications.getUnreadCount);

  const userRole = currentUser?.role ?? "alumni";
  const visibleItems = NAV_ITEMS.filter((item) =>
    (item.roles as readonly string[]).includes(userRole)
  );

  return (
    <aside className="hidden lg:flex flex-col w-60 h-screen fixed left-0 top-0 bg-white border-r border-border z-40">
      {/* Logo */}
      <div className="h-16 px-5 flex items-center gap-2.5 border-b border-border">
        <Image 
          src="/Woxsen_University_Registered-2.jpg" 
          alt="Woxsen Logo" 
          width={32} 
          height={32} 
          className="w-8 h-8 rounded-md object-contain flex-shrink-0" 
        />
        <div>
          <p className="font-semibold text-text-primary text-sm leading-tight">
            Alumni Connect
          </p>
          <p className="text-[10px] text-text-muted leading-tight">
            Woxsen University
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = iconMap[item.icon];
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative",
                isActive
                  ? "bg-primary-soft text-primary"
                  : "text-text-muted hover:bg-bg hover:text-text-primary"
              )}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-primary rounded-full" />
              )}
              {Icon && <Icon className="w-5 h-5 flex-shrink-0" />}
              <span className="flex-1">{item.label}</span>
              {item.icon === "Bell" && unreadCount && unreadCount > 0 ? (
                <span className="bg-primary text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              ) : null}
            </Link>
          );
        })}

        {/* Admin link */}
        {userRole === "admin" && (
          <>
            <div className="h-px bg-border my-3" />
            <Link
              href="/admin"
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150",
                pathname.startsWith("/admin")
                  ? "bg-amber-50 text-amber-700"
                  : "text-text-muted hover:bg-bg hover:text-text-primary"
              )}
            >
              <Shield className="w-5 h-5" />
              Admin Panel
            </Link>
          </>
        )}
      </nav>

      {/* User section */}
      <div className="p-3 border-t border-border">
        <Link
          href={profile?.username ? `/alumni/${profile.username}` : "/profile/edit"}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-bg transition-colors"
        >
          {profile?.photoUrl ? (
            <Image
              src={profile.photoUrl}
              alt={profile.displayName}
              width={36}
              height={36}
              className="w-9 h-9 rounded-full object-cover border border-border"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-primary-soft text-primary flex items-center justify-center text-sm font-semibold">
              {clerkUser?.firstName?.[0] ?? "?"}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-text-primary truncate">
              {profile?.displayName ?? clerkUser?.firstName ?? "User"}
            </p>
            <p className="text-[10px] text-text-muted capitalize">
              {userRole === "management_staff" ? "Management Staff" : userRole}
            </p>
          </div>
          <Settings className="w-4 h-4 text-text-muted" />
        </Link>
      </div>
    </aside>
  );
}
