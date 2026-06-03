"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatDate } from "@/lib/utils";
import { UserCog, UserPlus, UserMinus } from "lucide-react";
import { Doc } from "@/convex/_generated/dataModel";

type ListedProfile = {
  userId: string;
  displayName?: string;
};

export default function AdminStaffPage() {
  const users = useQuery(api.users.listUsers);
  const updateRole = useMutation(api.users.updateRole);
  const profiles = useQuery(api.profiles.listProfiles, {});

  const profileMap = new Map<string, ListedProfile>(
    (profiles ?? []).map((profile: ListedProfile) => [profile.userId, profile])
  );
  const ctdStaff: Doc<"users">[] =
    users?.filter((user: Doc<"users">) => user.role === "ctd_staff") ?? [];
  const nonStaff: Doc<"users">[] =
    users?.filter((user: Doc<"users">) => user.role === "alumni") ?? [];

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <UserCog className="w-6 h-6 text-primary" />
        <h1 className="text-h1 text-text-primary">CTD Staff Management</h1>
      </div>

      {/* Current CTD Staff */}
      <div>
        <h2 className="text-h3 text-text-primary mb-4">Current CTD Staff ({ctdStaff.length})</h2>
        <div className="bg-white rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-bg">
              <th className="text-left px-4 py-3 font-semibold text-text-primary">Name</th>
              <th className="text-left px-4 py-3 font-semibold text-text-primary">Email</th>
              <th className="text-left px-4 py-3 font-semibold text-text-primary">Since</th>
              <th className="text-left px-4 py-3 font-semibold text-text-primary">Actions</th>
            </tr></thead>
            <tbody>
              {ctdStaff.map((user) => (
                <tr key={user._id} className="border-b border-border">
                  <td className="px-4 py-3 font-medium">{profileMap.get(user._id)?.displayName ?? "—"}</td>
                  <td className="px-4 py-3 text-text-muted">{user.email}</td>
                  <td className="px-4 py-3 text-text-muted text-xs">{formatDate(user.createdAt)}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => updateRole({ userId: user._id, role: "alumni" })} className="text-destructive hover:text-destructive/80 transition-colors" title="Revoke CTD role">
                      <UserMinus className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {ctdStaff.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-text-muted">No CTD staff assigned</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign New */}
      <div>
        <h2 className="text-h3 text-text-primary mb-4">Assign CTD Role</h2>
        <div className="bg-white rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border bg-bg">
              <th className="text-left px-4 py-3 font-semibold text-text-primary">Name</th>
              <th className="text-left px-4 py-3 font-semibold text-text-primary">Email</th>
              <th className="text-left px-4 py-3 font-semibold text-text-primary">Actions</th>
            </tr></thead>
            <tbody>
              {nonStaff.slice(0, 20).map((user) => (
                <tr key={user._id} className="border-b border-border">
                  <td className="px-4 py-3 font-medium">{profileMap.get(user._id)?.displayName ?? "—"}</td>
                  <td className="px-4 py-3 text-text-muted">{user.email}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => updateRole({ userId: user._id, role: "ctd_staff" })} className="text-primary hover:text-primary-hover transition-colors" title="Assign CTD role">
                      <UserPlus className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
