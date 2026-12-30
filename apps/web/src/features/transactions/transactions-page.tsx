import { useQuery } from "@tanstack/solid-query";
import { ChevronLeft, ChevronRight, ReceiptText, Search, SlidersHorizontal, Tags } from "lucide";
import { createSignal, For, Show } from "solid-js";

import { Sheet } from "~/components/dialog";
import Icon from "~/components/icon";
import Seo from "~/components/seo";
import { EmptyState, ErrorNotice, PageHeader, RequireSession, SkeletonRows } from "~/components/ui";
import { plural } from "~/lib/format";
import { orpc } from "~/utils/orpc";

import { PAGE_SIZE, type TransactionType } from "./model";
import { TransactionFilterFields } from "./transaction-filters";
import { TransactionRow } from "./transaction-row";

export default function TransactionsPage() {
  return (
    <>
      <Seo title="Transactions - AttijariFlare" path="/transactions" noindex />
      <RequireSession>
        <PageHeader
          title="Transactions"
          description="Every line from your statements. Change a category and the app learns it for that merchant."
          actions={
            <a href="/categories" class="btn-quiet">
              <Icon icon={Tags} size={18} />
              Manage categories
            </a>
          }
        />
        <TransactionList />
      </RequireSession>
    </>
  );
}

function TransactionList() {
  const [month, setMonth] = createSignal("");
  const [categoryId, setCategoryId] = createSignal("");
  const [statementId, setStatementId] = createSignal("");
  const [type, setType] = createSignal("");
  const [searchText, setSearchText] = createSignal("");
  const [search, setSearch] = createSignal("");
  const [page, setPage] = createSignal(1);
  const [filtersOpen, setFiltersOpen] = createSignal(false);

  const months = useQuery(() => orpc.transactions.months.queryOptions());
  const categories = useQuery(() => orpc.categories.list.queryOptions());
  const statementList = useQuery(() => orpc.statements.list.queryOptions());
  const list = useQuery(() =>
    orpc.transactions.list.queryOptions({
      input: {
        month: month() || undefined,
        categoryId: categoryId() || undefined,
        statementId: statementId() || undefined,
        type: (type() || undefined) as TransactionType | undefined,
        search: search() || undefined,
        page: page(),
        pageSize: PAGE_SIZE,
      },
    }),
  );

  const filter =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPage(1);
    };

  const pageCount = () => Math.max(1, Math.ceil((list.data?.total ?? 0) / PAGE_SIZE));
  const activeFilters = () => [month(), categoryId(), statementId(), type()].filter(Boolean).length;
  const clearFilters = () => {
    setMonth("");
    setCategoryId("");
    setStatementId("");
    setType("");
    setPage(1);
  };

  return (
    <div class="space-y-4">
      <div class="flex gap-2">
        <form
          role="search"
          class="relative flex-1"
          onSubmit={(event) => {
            event.preventDefault();
            filter(setSearch)(searchText().trim());
          }}
        >
          <label for="transaction-search" class="sr-only">
            Search descriptions and merchants
          </label>
          <Icon
            icon={Search}
            size={18}
            class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-faint"
          />
          <input
            id="transaction-search"
            type="search"
            class="field pr-24 pl-10"
            placeholder="Description or merchant"
            maxlength="100"
            value={searchText()}
            onInput={(e) => setSearchText(e.currentTarget.value)}
          />
          <button
            type="submit"
            class="btn-ghost absolute top-1/2 right-1 min-h-9 -translate-y-1/2 px-3 text-action"
          >
            Search
          </button>
        </form>
        <button
          type="button"
          class="btn-quiet relative lg:hidden"
          aria-label={`Filters${activeFilters() ? `, ${activeFilters()} active` : ""}`}
          onClick={() => setFiltersOpen(true)}
        >
          <Icon icon={SlidersHorizontal} size={18} />
          <span class="hidden sm:inline">Filters</span>
          <Show when={activeFilters() > 0}>
            <span class="figures grid size-5 place-items-center rounded-control bg-action text-[0.6875rem] text-action-ink">
              {activeFilters()}
            </span>
          </Show>
        </button>
      </div>

      <div class="hidden grid-cols-4 gap-3 lg:grid">
        <TransactionFilterFields
          idPrefix="filter"
          month={month()}
          categoryId={categoryId()}
          statementId={statementId()}
          type={type()}
          months={months.data ?? []}
          categories={categories.data ?? []}
          statements={statementList.data ?? []}
          onMonthChange={filter(setMonth)}
          onCategoryChange={filter(setCategoryId)}
          onStatementChange={filter(setStatementId)}
          onTypeChange={filter(setType)}
        />
      </div>

      <Sheet
        open={filtersOpen()}
        title="Filters"
        onClose={() => setFiltersOpen(false)}
        footer={
          <div class="flex gap-2">
            <button type="button" class="btn-quiet flex-1" onClick={clearFilters}>
              Clear
            </button>
            <button type="button" class="btn-primary flex-1" onClick={() => setFiltersOpen(false)}>
              Show {list.data ? plural(list.data.total, "result") : "results"}
            </button>
          </div>
        }
      >
        <div class="space-y-4">
          <TransactionFilterFields
            idPrefix="sheet"
            month={month()}
            categoryId={categoryId()}
            statementId={statementId()}
            type={type()}
            months={months.data ?? []}
            categories={categories.data ?? []}
            statements={statementList.data ?? []}
            onMonthChange={filter(setMonth)}
            onCategoryChange={filter(setCategoryId)}
            onStatementChange={filter(setStatementId)}
            onTypeChange={filter(setType)}
          />
        </div>
      </Sheet>

      <Show when={list.isError}>
        <ErrorNotice title="Could not load transactions" message={list.error?.message} />
      </Show>

      <Show when={list.data} fallback={<SkeletonRows rows={6} />}>
        {(data) => (
          <>
            <div class="flex items-center justify-between gap-3 text-sm text-ink-soft">
              <span class="figures" aria-live="polite">
                {plural(data().total, "transaction")}
              </span>
              <Show when={activeFilters() > 0 || search()}>
                <button
                  type="button"
                  class="link min-h-11"
                  onClick={() => {
                    clearFilters();
                    setSearchText("");
                    setSearch("");
                  }}
                >
                  Clear search and filters
                </button>
              </Show>
            </div>
            <Show
              when={data().items.length > 0}
              fallback={
                <EmptyState icon={ReceiptText} title="No transactions match">
                  Try another month or category, or clear the search.
                </EmptyState>
              }
            >
              <div class="overflow-hidden rounded-panel border border-rule bg-paper-card">
                <div
                  class="hidden grid-cols-[6.5rem_minmax(0,1fr)_19rem_9.5rem] gap-4 border-b border-rule bg-paper-sunken/70 px-4 py-2.5 font-mono text-[0.6875rem] font-medium tracking-[0.06em] text-ink-soft uppercase xl:grid"
                  aria-hidden="true"
                >
                  <span>Date</span>
                  <span>Description</span>
                  <span>Category</span>
                  <span class="text-right">Amount</span>
                </div>
                <ul class="divide-y divide-rule">
                  <For each={data().items} keyed={(row) => row.id}>
                    {(row) => <TransactionRow row={row()} categories={categories.data ?? []} />}
                  </For>
                </ul>
              </div>
            </Show>
            <Show when={pageCount() > 1}>
              <nav aria-label="Pages" class="flex items-center justify-between gap-2 text-sm">
                <button
                  type="button"
                  class="btn-quiet"
                  disabled={page() <= 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  <Icon icon={ChevronLeft} size={18} />
                  Previous
                </button>
                <span class="figures text-ink-soft">
                  Page {page()} of {pageCount()}
                </span>
                <button
                  type="button"
                  class="btn-quiet"
                  disabled={page() >= pageCount()}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                  <Icon icon={ChevronRight} size={18} />
                </button>
              </nav>
            </Show>
          </>
        )}
      </Show>
    </div>
  );
}
