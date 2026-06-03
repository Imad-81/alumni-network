"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Megaphone, Send } from "lucide-react";

export default function AdminBroadcastPage() {
  const broadcastNotification = useMutation(api.notifications.broadcastNotification);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [linkTo, setLinkTo] = useState("");
  const [targetRole, setTargetRole] = useState<"alumni" | "ctd_staff" | "">("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string>("");

  const handleSend = async () => {
    if (!title || !body) return;
    setLoading(true);
    try {
      const res = await broadcastNotification({
        type: "event_new",
        title,
        body,
        linkTo: linkTo || undefined,
        targetRole: targetRole || undefined,
      });
      setResult(`Sent to ${res.sent} users`);
      setTitle("");
      setBody("");
      setLinkTo("");
    } catch (error) {
      console.error(error);
      setResult("Failed to send");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Megaphone className="w-6 h-6 text-primary" />
        <h1 className="text-h1 text-text-primary">Broadcast Notification</h1>
      </div>

      <div className="bg-white rounded-2xl border border-border p-6 space-y-5">
        <div>
          <label className="block text-sm font-semibold text-text-primary mb-2">Title *</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Notification title" className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-text-primary mb-2">Message *</label>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Notification message..." rows={3} className="w-full px-4 py-3 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-none" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-text-primary mb-2">Link (optional)</label>
          <input type="text" value={linkTo} onChange={(e) => setLinkTo(e.target.value)} placeholder="/events/..." className="w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-text-primary mb-2">Target Audience</label>
          <div className="flex gap-2">
            {[
              { value: "", label: "All Users" },
              { value: "alumni", label: "Alumni Only" },
              { value: "ctd_staff", label: "CTD Staff Only" },
            ].map((t) => (
              <button key={t.value} type="button" onClick={() => setTargetRole(t.value as typeof targetRole)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${targetRole === t.value ? "bg-primary text-white" : "bg-bg text-text-muted hover:bg-border"}`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleSend} disabled={loading || !title || !body} className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-6 h-12 rounded-xl hover:bg-primary-hover transition-all disabled:opacity-50">
            <Send className="w-4 h-4" /> {loading ? "Sending..." : "Broadcast"}
          </button>
          {result && <span className="text-sm text-success font-medium">{result}</span>}
        </div>
      </div>
    </div>
  );
}
