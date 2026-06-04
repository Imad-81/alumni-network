"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Badge } from "@/components/shared/Badge";
import { formatDate } from "@/lib/utils";
import { Download, ShieldCheck, ShieldOff, Search } from "lucide-react";
import { useState } from "react";
import { Doc } from "@/convex/_generated/dataModel";

type ListedProfile = {
  userId: string;
  displayName?: string;
  school?: string;
  programme?: string;
  graduationYear?: number;
};

export default function AdminAlumniPage() {
  const users = useQuery(api.users.listUsers);
  const profiles = useQuery(api.profiles.listProfiles, {});
  const updateVerification = useMutation(api.users.updateVerificationStatus);

  const [search, setSearch] = useState("");

  const profileMap = new Map<string, ListedProfile>(
    (profiles ?? []).map((profile: ListedProfile) => [profile.userId, profile])
  );

  const filtered: Doc<"users">[] = (users ?? []).filter((u: Doc<"users">) => {
    if (!search) return true;
    const profile = profileMap.get(u._id);
    const term = search.toLowerCase();
    return (
      u.email.toLowerCase().includes(term) ||
      profile?.displayName?.toLowerCase().includes(term) ||
      profile?.school?.toLowerCase().includes(term)
    );
  });

  const exportCsv = () => {
    if (!filtered) return;
    const rows = [
      ["Name", "Email", "Role", "Verification", "School", "Programme", "Graduation Year", "Joined"],
      ...filtered.map((user) => {
        const profile = profileMap.get(user._id);
        return [
          profile?.displayName ?? "",
          user.email,
          user.role,
          user.verificationStatus,
          profile?.school ?? "",
          profile?.programme ?? "",
          profile?.graduationYear?.toString() ?? "",
          formatDate(user.createdAt),
        ];
      }),
    ];
    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
          .join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "woxsen-alumni-export.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-h1 text-text-primary">Alumni Management</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-text-muted">{users?.length ?? 0} total</span>
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-2 bg-white text-primary border border-primary font-semibold px-4 h-10 rounded-xl hover:bg-primary-soft transition-all text-sm"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, school..."
          className="w-full h-10 pl-10 pr-4 rounded-xl border border-border bg-white text-sm text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
        />
      </div>

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-bg">
                <th className="text-left px-4 py-3 font-semibold text-text-primary">Name</th>
                <th className="text-left px-4 py-3 font-semibold text-text-primary">Email</th>
                <th className="text-left px-4 py-3 font-semibold text-text-primary">Role</th>
                <th className="text-left px-4 py-3 font-semibold text-text-primary">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-text-primary">Joined</th>
                <th className="text-left px-4 py-3 font-semibold text-text-primary">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered?.map((user) => {
                const profile = profileMap.get(user._id);
                return (
                  <tr key={user._id} className="border-b border-border hover:bg-bg/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-text-primary">
                      {profile?.displayName ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-text-muted">{user.email}</td>
                    <td className="px-4 py-3">
                      <Badge variant={`role_${user.role}` as "role_alumni" | "role_management" | "role_admin"} />
                    </td>
                    <td className="px-4 py-3">
                      {user.verificationStatus === "woxsen_verified" ? (
                        <Badge variant="woxsen_verified" />
                      ) : (
                        <span className="text-text-muted text-xs">{user.verificationStatus}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-text-muted text-xs">{formatDate(user.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {user.verificationStatus !== "woxsen_verified" ? (
                          <button
                            onClick={() => updateVerification({ userId: user._id, verificationStatus: "woxsen_verified" })}
                            className="text-success hover:text-success/80 transition-colors"
                            title="Grant Woxsen Verified"
                          >
                            <ShieldCheck className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => updateVerification({ userId: user._id, verificationStatus: "unverified" })}
                            className="text-destructive hover:text-destructive/80 transition-colors"
                            title="Revoke Verification"
                          >
                            <ShieldOff className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
