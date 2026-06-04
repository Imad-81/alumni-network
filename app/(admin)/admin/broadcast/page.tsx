"use client";

import { useState } from "react";
import { useAction, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Megaphone, Send } from "lucide-react";
import { GRADUATION_YEAR_MAX, GRADUATION_YEAR_MIN, SCHOOLS } from "@/lib/constants";

export default function AdminBroadcastPage() {
  const broadcastNotification = useMutation(api.notifications.broadcastNotification);
  const sendBroadcastEmail = useAction(api.emails.sendBroadcastEmail);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [linkTo, setLinkTo] = useState("");
  const [targetRole, setTargetRole] = useState<"alumni" | "management_staff" | "">("");
  const [school, setSchool] = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [sendEmail, setSendEmail] = useState(false);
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
        school: school || undefined,
        graduationYear: graduationYear ? Number(graduationYear) : undefined,
      });
      let emailText = "";
      if (sendEmail) {
        const emailRes = await sendBroadcastEmail({
          title,
          body,
          linkTo: linkTo || undefined,
          targetRole: targetRole || undefined,
          school: school || undefined,
          graduationYear: graduationYear ? Number(graduationYear) : undefined,
        });
        emailText = ` · email sent ${emailRes.sent}`;
        if ("reason" in emailRes && emailRes.reason) {
          emailText = ` · email skipped (${emailRes.reason})`;
        }
      }
      setResult(`In-app sent to ${res.sent} users${emailText}`);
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
              { value: "management_staff", label: "Management Staff Only" },
            ].map((t) => (
              <button key={t.value} type="button" onClick={() => setTargetRole(t.value as typeof targetRole)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${targetRole === t.value ? "bg-primary text-white" : "bg-bg text-text-muted hover:bg-border"}`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="block text-sm font-semibold text-text-primary">
            School
            <select
              value={school}
              onChange={(event) => setSchool(event.target.value)}
              className="mt-2 w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            >
              <option value="">All schools</option>
              {SCHOOLS.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold text-text-primary">
            Graduation Year
            <select
              value={graduationYear}
              onChange={(event) => setGraduationYear(event.target.value)}
              className="mt-2 w-full h-12 px-4 rounded-xl border border-border bg-white text-text-primary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            >
              <option value="">All years</option>
              {Array.from(
                { length: GRADUATION_YEAR_MAX - GRADUATION_YEAR_MIN + 1 },
                (_, index) => GRADUATION_YEAR_MAX - index
              ).map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={sendEmail}
            onChange={(event) => setSendEmail(event.target.checked)}
            className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
          />
          <span className="text-sm text-text-primary font-medium">
            Also send email
          </span>
        </label>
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
