import { mapServiceError } from "../../errors";
import { protectedProcedure } from "../../index";
import {
  createCategorySchema,
  deleteCategorySchema,
  updateCategorySchema,
} from "./categories.schemas";
import {
  createUserCategory,
  deleteUserCategory,
  listUserCategories,
  updateUserCategory,
} from "./categories.service";

export const categoriesRouter = {
  list: protectedProcedure.handler(({ context }) =>
    listUserCategories(context.db, context.session.user.id),
  ),

  create: protectedProcedure.input(createCategorySchema).handler(async ({ context, input }) => {
    try {
      return await createUserCategory(context.db, context.session.user.id, input);
    } catch (error) {
      throw mapServiceError(error);
    }
  }),

  update: protectedProcedure.input(updateCategorySchema).handler(async ({ context, input }) => {
    try {
      return await updateUserCategory(context.db, context.session.user.id, input);
    } catch (error) {
      throw mapServiceError(error);
    }
  }),

  delete: protectedProcedure.input(deleteCategorySchema).handler(async ({ context, input }) => {
    try {
      return await deleteUserCategory(context.db, context.session.user.id, input);
    } catch (error) {
      throw mapServiceError(error);
    }
  }),
};
