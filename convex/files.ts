import { mutation } from "./_generated/server";

// ── Generate Upload URL ──
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});
