import { mapServiceError } from "../../errors";
import { protectedProcedure } from "../../index";
import { acceptPrivacy, getPrivacyStatus } from "./privacy.service";

// Account deletion is better-auth's POST /api/auth/delete-user; its beforeDelete hook runs
// `purgeUserData` (apps/server/src/services.ts) before the user row goes.
export const accountRouter = {
  privacy: protectedProcedure.handler(({ context }) =>
    getPrivacyStatus({ db: context.db, userId: context.session.user.id }),
  ),

  acceptPrivacy: protectedProcedure.handler(async ({ context }) => {
    try {
      return await acceptPrivacy({ db: context.db, userId: context.session.user.id });
    } catch (error) {
      throw mapServiceError(error);
    }
  }),
};
