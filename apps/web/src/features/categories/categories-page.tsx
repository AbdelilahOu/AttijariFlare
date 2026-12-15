import { useQuery } from "@tanstack/solid-query";
import { Tags } from "lucide";
import { For, Show } from "solid-js";

import Seo from "~/components/seo";
import { EmptyState, ErrorNotice, PageHeader, RequireSession, SkeletonRows } from "~/components/ui";
import { plural } from "~/lib/format";
import { orpc } from "~/utils/orpc";

import { AddCategoryForm } from "./category-form";
import { CategoryRow } from "./category-row";
import { groupedCategories } from "./model";

export default function CategoriesPage() {
  return (
    <>
      <Seo title="Categories - AttijariFlare" path="/categories" noindex />
      <RequireSession>
        <PageHeader
          title="Categories"
          description="Group spending the way you think about it. Subcategories roll up into their parent."
        />
        <CategoryManager />
      </RequireSession>
    </>
  );
}

function CategoryManager() {
  const categories = useQuery(() => orpc.categories.list.queryOptions());
  const topLevel = () => (categories.data ?? []).filter((category) => !category.parentId);

  return (
    <div class="space-y-8">
      <AddCategoryForm topLevel={topLevel()} />

      <Show when={categories.isError}>
        <ErrorNotice title="Could not load categories" message={categories.error?.message} />
      </Show>

      <Show when={categories.data} fallback={<SkeletonRows rows={5} />}>
        {(rows) => (
          <Show
            when={rows().length > 0}
            fallback={
              <EmptyState icon={Tags} title="No categories yet">
                Add your first category above. Transactions can then be sorted into it.
              </EmptyState>
            }
          >
            <section aria-labelledby="category-list-title">
              <h2 id="category-list-title" class="mb-3 text-lg font-semibold">
                {plural(rows().length, "category", "categories")}
              </h2>
              <ul class="divide-y divide-rule overflow-hidden rounded-panel border border-rule bg-paper-raised">
                <For each={groupedCategories(rows())} keyed={(entry) => entry.category.id}>
                  {(entry) => (
                    <CategoryRow
                      category={entry().category}
                      depth={entry().depth}
                      topLevel={topLevel()}
                    />
                  )}
                </For>
              </ul>
            </section>
          </Show>
        )}
      </Show>
    </div>
  );
}
