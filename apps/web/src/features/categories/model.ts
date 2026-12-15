import type { categoryKinds } from "@attijari-flare/api/enums";
import { useQueryClient } from "@tanstack/solid-query";

import { orpc } from "~/utils/orpc";

export type CategoryKind = (typeof categoryKinds)[number];

export type Category = {
  id: string;
  name: string;
  kind: CategoryKind;
  color: string | null;
  parentId: string | null;
  transactions: number;
};

export const DEFAULT_COLOR = "#6b7280";

export function kindLabel(kind: string) {
  return kind.charAt(0).toUpperCase() + kind.slice(1);
}

export function useInvalidateCategories() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: orpc.categories.key() }),
      queryClient.invalidateQueries({ queryKey: orpc.allocations.key() }),
      queryClient.invalidateQueries({ queryKey: orpc.transactions.key() }),
    ]);
}

/** Parents first, each followed by its subcategories; orphans keep their place at the end. */
export function groupedCategories(
  rows: readonly Category[],
): { category: Category; depth: number }[] {
  const ids = new Set(rows.map((row) => row.id));
  const result: { category: Category; depth: number }[] = [];
  for (const row of rows) {
    if (row.parentId && ids.has(row.parentId)) continue;
    result.push({ category: row, depth: 0 });
    for (const child of rows) {
      if (child.parentId === row.id) result.push({ category: child, depth: 1 });
    }
  }
  return result;
}
