import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { Webhook } from "svix";

const http = httpRouter();

http.route({
  path: "/clerk-webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("Missing CLERK_WEBHOOK_SECRET");
      return new Response("Server misconfigured", { status: 500 });
    }

    // Verify the webhook signature
    const svixId = request.headers.get("svix-id");
    const svixTimestamp = request.headers.get("svix-timestamp");
    const svixSignature = request.headers.get("svix-signature");

    if (!svixId || !svixTimestamp || !svixSignature) {
      return new Response("Missing svix headers", { status: 400 });
    }

    const body = await request.text();

    let event: {
      type: string;
      data: {
        id: string;
        email_addresses: Array<{
          email_address: string;
          verification?: { status?: string };
        }>;
        public_metadata: Record<string, unknown>;
      };
    };

    try {
      const wh = new Webhook(webhookSecret);
      event = wh.verify(body, {
        "svix-id": svixId,
        "svix-timestamp": svixTimestamp,
        "svix-signature": svixSignature,
      }) as typeof event;
    } catch (err) {
      console.error("Webhook verification failed:", err);
      return new Response("Invalid signature", { status: 400 });
    }

    // Public sign-up defaults to alumni. Management/admin roles are assigned later
    // by trusted Clerk metadata or admin tools, not by the signup page.
    if (event.type === "user.created" || event.type === "user.updated") {
      const { id, email_addresses, public_metadata } = event.data;
      const email = email_addresses[0]?.email_address;

      if (!email) {
        return new Response("No email found", { status: 400 });
      }

      const role =
        (public_metadata.role as "alumni" | "management_staff" | "admin") || "alumni";
      const verificationStatus = email_addresses.some(
        (emailAddress) =>
          emailAddress.verification?.status === "verified"
      )
        ? "email_verified"
        : "unverified";

      await ctx.runMutation(internal.users.syncUserFromClerk, {
        clerkId: id,
        email,
        role,
        verificationStatus,
        onboardingComplete: false,
      });
    }

    return new Response("OK", { status: 200 });
  }),
});

export default http;
