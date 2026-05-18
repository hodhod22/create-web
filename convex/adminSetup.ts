import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const ADMIN_EMAILS = [
  "ezadkhahaali@gmail.com",
];

export const setupAdmin = mutation({
  args: {
    email: v.string(),
    name: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      throw new Error("Du måste vara inloggad");
    }

    const identity = await ctx.auth.getUserIdentity();
    const rawEmail = identity?.email ?? args.email;
    if (!rawEmail) {
      throw new Error("Saknar e-postadress för kontot");
    }
    const userEmail = rawEmail.toLowerCase();
    const isAdmin = ADMIN_EMAILS.includes(userEmail);

    const existingUser = await ctx.db.get(userId);
    if (!existingUser) {
      throw new Error("Saknar användarprofil. Försök logga ut och in igen.");
    }

    await ctx.db.patch(userId, {
      email: userEmail,
      name: args.name ?? identity?.name ?? userEmail,
      isAdmin,
      createdAt: existingUser.createdAt ?? Date.now(),
      updatedAt: Date.now(),
    });

    return {
      success: true,
      message: `Admin-status uppdaterad: ${isAdmin}`,
      isAdmin,
    };
  },
});

export const getAdminStatus = query({
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);

    if (userId === null) {
      return { isAdmin: false, isLoggedIn: false, email: null, name: null };
    }

    const user = await ctx.db.get(userId);
    const identity = await ctx.auth.getUserIdentity();
    const userEmail = identity?.email?.toLowerCase() ?? user?.email ?? null;
    const isAdminByEmail = userEmail
      ? ADMIN_EMAILS.includes(userEmail)
      : false;

    return {
      isAdmin: user?.isAdmin ?? isAdminByEmail,
      isLoggedIn: true,
      email: identity?.email ?? user?.email ?? null,
      userId: identity?.subject ?? null,
      name: user?.name ?? identity?.name ?? null,
    };
  },
});
