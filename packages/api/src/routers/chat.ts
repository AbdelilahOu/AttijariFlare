import { deleteChatMessages } from "@attijari-flare/db/queries";

import { listChatHistory } from "../chat";
import { protectedProcedure } from "../index";

export const chatRouter = {
  /** The user's latest chat messages, oldest first. */
  history: protectedProcedure.handler(({ context }) =>
    listChatHistory(context.db, context.session.user.id),
  ),

  /** Deletes the user's whole conversation. */
  clear: protectedProcedure.handler(async ({ context }) => {
    await deleteChatMessages(context.db, { userId: context.session.user.id });
  }),
};
