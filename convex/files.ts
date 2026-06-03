import { mutation } from "./_generated/server";
import { requireAuth } from "./_helpers";

// ── Generate Upload URL ──
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAuth(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});
