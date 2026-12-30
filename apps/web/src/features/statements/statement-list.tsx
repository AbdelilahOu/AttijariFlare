import type { StatementSummary } from "@attijari-flare/api/modules/statements/statements.service";
import { ExternalLink, FileText, Trash } from "lucide";
import { For, Show } from "solid-js";

import Icon from "~/components/icon";
import { EmptyState, ErrorNotice, SkeletonRows, StatusBadge } from "~/components/ui";
import { formatPeriod, plural } from "~/lib/format";

import { statementPdfUrl } from "./upload-client";

export function StatementList(props: {
  statements: readonly StatementSummary[] | undefined;
  isPending: boolean;
  loadError?: string;
  deleteError?: string;
  deletePending: boolean;
  onRequestDelete: (statement: StatementSummary) => void;
}) {
  return (
    <section aria-labelledby="all-statements-title">
      <h2 id="all-statements-title" class="mb-3 text-lg font-semibold">
        All statements
      </h2>
      <Show when={props.loadError}>
        {(message) => <ErrorNotice title="Could not load statements" message={message()} />}
      </Show>
      <Show when={props.deleteError}>
        {(message) => (
          <div class="mb-3">
            <ErrorNotice title="Could not delete the statement" message={message()} />
          </div>
        )}
      </Show>
      <Show
        when={props.statements && props.statements.length > 0}
        fallback={
          <Show when={!props.isPending} fallback={<SkeletonRows rows={3} />}>
            <EmptyState icon={FileText} title="No statements yet">
              Your first upload appears here with its extraction status.
            </EmptyState>
          </Show>
        }
      >
        <div class="overflow-hidden rounded-panel border border-rule bg-paper-card">
          <div
            class="hidden grid-cols-[minmax(0,1fr)_15rem_9rem_7rem_12rem] gap-4 border-b border-rule bg-paper-sunken/70 px-4 py-2.5 font-mono text-[0.6875rem] font-medium tracking-[0.06em] text-ink-soft uppercase xl:grid"
            aria-hidden="true"
          >
            <span>File</span>
            <span>Period</span>
            <span>Status</span>
            <span class="text-right">Transactions</span>
            <span />
          </div>
          <ul class="divide-y divide-rule">
            <For each={props.statements}>
              {(statement) => (
                <li class="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 px-4 py-3.5 xl:grid-cols-[minmax(0,1fr)_15rem_9rem_7rem_12rem] xl:items-center">
                  <div class="min-w-0">
                    <p class="truncate font-medium">{statement.fileName}</p>
                    <p class="figures mt-0.5 text-xs text-ink-soft xl:hidden">
                      {formatPeriod(statement.periodStart, statement.periodEnd)}
                      {", "}
                      {plural(statement.transactionCount, "transaction")}
                    </p>
                    <Show when={statement.error}>
                      <p class="mt-1 text-xs break-words text-garnet">{statement.error}</p>
                    </Show>
                  </div>
                  <div class="figures hidden text-sm xl:block">
                    {formatPeriod(statement.periodStart, statement.periodEnd)}
                  </div>
                  <div class="col-start-2 row-start-1 justify-self-end xl:col-start-auto xl:row-start-auto xl:justify-self-start">
                    <StatusBadge status={statement.status} />
                  </div>
                  <div class="figures hidden text-right text-sm xl:block">
                    {statement.transactionCount}
                  </div>
                  <div class="col-span-2 -mb-1 -ml-3 flex gap-1 xl:col-span-1 xl:ml-0 xl:justify-end">
                    <a
                      class="btn-ghost min-h-10 px-3"
                      href={statementPdfUrl(statement.id)}
                      target="_blank"
                      rel="noopener"
                    >
                      <Icon icon={ExternalLink} size={16} />
                      View PDF
                      <span class="sr-only">(opens in a new tab)</span>
                    </a>
                    <button
                      type="button"
                      class="btn-ghost min-h-10 px-3 hover:bg-garnet-tint hover:text-garnet"
                      disabled={props.deletePending}
                      onClick={() => props.onRequestDelete(statement)}
                    >
                      <Icon icon={Trash} size={16} />
                      Delete
                    </button>
                  </div>
                </li>
              )}
            </For>
          </ul>
        </div>
      </Show>
    </section>
  );
}
