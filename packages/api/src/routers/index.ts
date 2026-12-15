import type { RouterClient } from "@orpc/server";

import { publicProcedure } from "../index";
import { accountRouter } from "../modules/account/account.router";
import { allocationsRouter } from "../modules/allocations/allocations.router";
import { categoriesRouter } from "../modules/categories/categories.router";
import { extractionRouter } from "../modules/extraction/extraction.router";
import { reportsRouter } from "../modules/reports/reports.router";
import { statementsRouter } from "../modules/statements/statements.router";
import { transactionsRouter } from "../modules/transactions/transactions.router";

export const appRouter = {
  account: accountRouter,
  extraction: extractionRouter,
  healthCheck: publicProcedure.handler(() => {
    return "OK";
  }),
  allocations: allocationsRouter,
  reports: reportsRouter,
  statements: statementsRouter,
  categories: categoriesRouter,
  transactions: transactionsRouter,
};
export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
