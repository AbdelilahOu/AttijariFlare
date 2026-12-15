import { protectedProcedure } from "../../index";
import { monthRangeSchema, optionalMonthRangeSchema } from "./reports.schemas";
import {
  listUserReportStatements,
  monthlyReport,
  needsReviewReport,
  spendByCategoryReport,
} from "./reports.service";

export const reportsRouter = {
  monthly: protectedProcedure
    .input(optionalMonthRangeSchema)
    .handler(({ context, input }) => monthlyReport(context.db, context.session.user.id, input)),

  spendByCategory: protectedProcedure
    .input(monthRangeSchema)
    .handler(({ context, input }) =>
      spendByCategoryReport(context.db, context.session.user.id, input),
    ),

  statements: protectedProcedure.handler(({ context }) =>
    listUserReportStatements(context.db, context.session.user.id),
  ),

  needsReview: protectedProcedure.handler(({ context }) =>
    needsReviewReport(context.db, context.session.user.id),
  ),
};
