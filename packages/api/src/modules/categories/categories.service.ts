import type { Database } from "@attijari-flare/db";
import { isUniqueConstraintViolation } from "@attijari-flare/db/errors";
import {
  categoryHasChildren,
  countAllocationsUsingCategory,
  createCategory,
  deleteCategory,
  getCategoryParent,
  listCategoriesWithUsage,
  updateCategory,
} from "@attijari-flare/db/queries";
import type { z } from "zod";

import { ServiceError } from "../../errors";
import type {
  createCategorySchema,
  deleteCategorySchema,
  updateCategorySchema,
} from "./categories.schemas";

export type CategoryErrorCode = "BAD_REQUEST" | "CONFLICT" | "NOT_FOUND";

export class CategoryError extends ServiceError<CategoryErrorCode> {}

async function assertValidParent(db: Database, userId: string, parentId: string, selfId?: string) {
  if (parentId === selfId) {
    throw new CategoryError("BAD_REQUEST", "A category cannot be its own parent");
  }
  const parent = await getCategoryParent(db, { userId, parentId });
  if (!parent) throw new CategoryError("BAD_REQUEST", "Unknown parent category");
  // One level of nesting keeps the tree free of cycles without walking it.
  if (parent.parentId) {
    throw new CategoryError("BAD_REQUEST", "The parent must be a top-level category");
  }
}

async function guardUnique<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (isUniqueConstraintViolation(error)) {
      throw new CategoryError("CONFLICT", "A category with this name already exists");
    }
    throw error;
  }
}

export function listUserCategories(db: Database, userId: string) {
  return listCategoriesWithUsage(db, { userId });
}

export async function createUserCategory(
  db: Database,
  userId: string,
  input: z.infer<typeof createCategorySchema>,
) {
  if (input.parentId) await assertValidParent(db, userId, input.parentId);
  return guardUnique(() => createCategory(db, { userId, ...input }));
}

export async function updateUserCategory(
  db: Database,
  userId: string,
  input: z.infer<typeof updateCategorySchema>,
) {
  const { id, ...patch } = input;
  if (patch.parentId) await assertValidParent(db, userId, patch.parentId, id);
  if (patch.parentId && (await categoryHasChildren(db, { userId, categoryId: id }))) {
    // A category with children cannot become a child itself (one level of nesting).
    throw new CategoryError("BAD_REQUEST", "This category has subcategories");
  }
  if (Object.keys(patch).length === 0) {
    throw new CategoryError("BAD_REQUEST", "Nothing to update");
  }
  const row = await guardUnique(() => updateCategory(db, { id, userId, patch }));
  if (!row) throw new CategoryError("NOT_FOUND", "Category not found");
  return row;
}

/** A category still used by allocations is refused, since an allocation must have one. */
export async function deleteUserCategory(
  db: Database,
  userId: string,
  input: z.infer<typeof deleteCategorySchema>,
) {
  const used = await countAllocationsUsingCategory(db, { userId, categoryId: input.id });
  if (used > 0) {
    throw new CategoryError(
      "CONFLICT",
      `Used by ${used} allocation(s); move them to another category first`,
    );
  }
  const deleted = await deleteCategory(db, { id: input.id, userId });
  if (!deleted) throw new CategoryError("NOT_FOUND", "Category not found");
  return deleted;
}
