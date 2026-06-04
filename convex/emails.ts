import { v } from "convex/values";
import type { RegisteredAction } from "convex/server";
import { action, internalAction } from "./_generated/server";
import { api } from "./_generated/api";

type SendBroadcastEmailArgs = {
  title: string;
  body: string;
  linkTo?: string;
  targetRole?: "alumni" | "management_staff" | "admin";
  school?: string;
  graduationYear?: number;
};

type SendBroadcastEmailResult = {
  sent: number;
  skipped: number;
  reason?: string;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getEmailConfig() {
  const apiKey = process.env.RESEND_API_KEY;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const from =
    process.env.RESEND_FROM_EMAIL ??
    "Woxsen Alumni Connect <no-reply@woxsen.edu.in>";
  return { apiKey, appUrl, from };
}

function buildEmailHtml({
  title,
  body,
  ctaLabel,
  link,
  preferencesLink,
}: {
  title: string;
  body: string;
  ctaLabel: string;
  link: string;
  preferencesLink: string;
}) {
  const safeTitle = escapeHtml(title);
  const safeBody = escapeHtml(body);
  const safeCtaLabel = escapeHtml(ctaLabel);
  const safeLink = escapeHtml(link);
  const safePreferencesLink = escapeHtml(preferencesLink);

  return `
    <div style="margin:0;padding:0;background:#F7F6F8;font-family:'Plus Jakarta Sans',Inter,Arial,sans-serif;color:#1A1A2E">
      <div style="max-width:640px;margin:0 auto;padding:32px 20px">
        <div style="background:#E74B5F;color:white;padding:20px 24px;border-radius:20px 20px 0 0;font-weight:700;font-size:20px">
          Woxsen Alumni Connect
        </div>
        <div style="background:white;border:1px solid #E8E8F0;border-top:0;border-radius:0 0 20px 20px;padding:28px 24px">
          <h1 style="font-size:22px;margin:0 0 12px">${safeTitle}</h1>
          <p style="font-size:15px;line-height:1.7;color:#6B6B8A;margin:0 0 24px">${safeBody}</p>
          <a href="${safeLink}" style="display:inline-block;background:#E74B5F;color:white;text-decoration:none;padding:12px 18px;border-radius:12px;font-weight:700">${safeCtaLabel}</a>
          <p style="font-size:12px;color:#A0A0BA;margin-top:28px">You are receiving this because you are part of Woxsen Alumni Connect. <a href="${safePreferencesLink}" style="color:#E74B5F;text-decoration:none">Manage notification preferences</a>.</p>
        </div>
      </div>
    </div>
  `;
}

async function sendEmail({
  apiKey,
  from,
  to,
  subject,
  html,
}: {
  apiKey: string;
  from: string;
  to: string;
  subject: string;
  html: string;
}) {
  return await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to,
      subject,
      html,
    }),
  });
}

export const sendBroadcastEmail: RegisteredAction<
  "public",
  SendBroadcastEmailArgs,
  SendBroadcastEmailResult
> = action({
  args: {
    title: v.string(),
    body: v.string(),
    linkTo: v.optional(v.string()),
    targetRole: v.optional(
      v.union(
        v.literal("alumni"),
        v.literal("management_staff"),
        v.literal("admin")
      )
    ),
    school: v.optional(v.string()),
    graduationYear: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const recipients = await ctx.runQuery(api.notifications.listEmailRecipients, {
      targetRole: args.targetRole,
      school: args.school,
      graduationYear: args.graduationYear,
    });

    const { apiKey, appUrl, from } = getEmailConfig();
    if (!apiKey) {
      return {
        sent: 0,
        skipped: recipients.length,
        reason: "RESEND_API_KEY is not configured",
      };
    }

    const link = args.linkTo ? `${appUrl}${args.linkTo}` : appUrl;
    let sent = 0;

    for (const email of recipients) {
      const response = await sendEmail({
        apiKey,
        from,
        to: email,
        subject: args.title,
        html: buildEmailHtml({
          title: args.title,
          body: args.body,
          ctaLabel: "Open Alumni Connect",
          link,
          preferencesLink: `${appUrl}/profile/edit`,
        }),
      });

      if (response.ok) sent += 1;
    }

    return { sent, skipped: recipients.length - sent };
  },
});

export const sendJobPostingConfirmation = internalAction({
  args: {
    to: v.string(),
    companyName: v.string(),
    roleTitle: v.string(),
  },
  handler: async (_ctx, args) => {
    const { apiKey, appUrl, from } = getEmailConfig();
    if (!apiKey) {
      return { sent: false, reason: "RESEND_API_KEY is not configured" };
    }

    const response = await sendEmail({
      apiKey,
      from,
      to: args.to,
      subject: "Your job posting was shared with Management",
      html: buildEmailHtml({
        title: "Job posting shared",
        body: `${args.roleTitle} at ${args.companyName} is now visible to the Management team.`,
        ctaLabel: "Open Dashboard",
        link: `${appUrl}/dashboard`,
        preferencesLink: `${appUrl}/profile/edit`,
      }),
    });

    return { sent: response.ok };
  },
});
