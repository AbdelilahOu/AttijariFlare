import { useMutation, useQueryClient } from "@tanstack/solid-query";
import { ExternalLink, Split } from "lucide";
import { createSignal, For, Show } from "solid-js";

import Icon from "~/components/icon";
import { FieldError, Money, SavedStamp } from "~/components/ui";
import AllocationEditor from "~/features/withdrawals/allocation-editor";
import { formatDate, formatDayMonth, plural } from "~/lib/format";
import { orpc } from "~/utils/orpc";

import { SERVER_URL, sourceMeta, type TransactionRowData, typeLabel } from "./model";

export function TransactionRow(props: {
  row: TransactionRowData;
  categories: readonly { id: string; name: string }[];
}) {
  const queryClient = useQueryClient();
  const [splitOpen, setSplitOpen] = createSignal(false);
  const [offer, setOffer] = createSignal<{ categoryId: string; count: number } | null>(null);
  const [error, setError] = createSignal<string>();
  const [savedKey, setSavedKey] = createSignal(0);
  const editorId = `split-${props.row.id}`;

  const invalidate = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: orpc.transactions.key() }),
      queryClient.invalidateQueries({ queryKey: orpc.categories.key() }),
    ]);

  const setCategory = useMutation(() =>
    orpc.transactions.setCategory.mutationOptions({
      onSuccess: async (result, variables) => {
        setError();
        setOffer(
          !variables.applyToMerchant && result.sameMerchantPending > 0
            ? { categoryId: variables.categoryId, count: result.sameMerchantPending }
            : null,
        );
        const key = savedKey() + 1;
        setSavedKey(key);
        setTimeout(() => {
          if (savedKey() === key) setSavedKey(0);
        }, 2600);
        await invalidate();
      },
      onError: (err) => setError(err.message),
    }),
  );

  const source = () =>
    props.row.categorySource ? sourceMeta[props.row.categorySource] : undefined;

  return (
    <li class="px-4 py-3.5">
      <div class="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-3 xl:grid-cols-[6.5rem_minmax(0,1fr)_19rem_9.5rem] xl:items-center">
        <div class="figures hidden text-sm text-ink-soft xl:block">
          {formatDate(props.row.bookingDate)}
        </div>

        <div class="min-w-0">
          <p class="font-medium break-words" dir="auto">
            {props.row.descriptionRaw}
          </p>
          <p class="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-soft">
            <span class="figures xl:hidden">{formatDayMonth(props.row.bookingDate)}</span>
            <span>{typeLabel(props.row.type)}</span>
            <Show when={props.row.merchantName}>
              {(name) => (
                <span dir="auto" class="text-ink-faint">
                  {name()}
                </span>
              )}
            </Show>
            <a
              class="inline-flex items-center gap-1 text-ink-faint hover:text-action"
              href={`${SERVER_URL}/api/statements/${props.row.statementId}/original`}
              target="_blank"
              rel="noopener"
            >
              Source PDF
              <Icon icon={ExternalLink} size={12} />
              <span class="sr-only">(opens in a new tab)</span>
            </a>
          </p>
        </div>

        <div class="col-start-2 row-start-1 text-right xl:col-start-4">
          <Money centimes={props.row.amount} signed class="text-base font-semibold" />
        </div>

        <div class="col-span-2 flex flex-wrap items-center gap-2 xl:col-span-1 xl:col-start-3 xl:row-start-1">
          <div class="relative min-w-0 flex-1">
            <span
              class="pointer-events-none absolute top-1/2 left-3 size-2 -translate-y-1/2 rounded-[2px] transition-colors duration-300"
              style={{ background: props.row.categoryColor ?? "var(--rule-strong)" }}
              aria-hidden="true"
            />
            <select
              aria-label={`Category for ${props.row.descriptionRaw}`}
              class="field-select min-h-10 pl-8 text-sm"
              value={props.row.categoryId ?? ""}
              disabled={setCategory.isPending}
              onChange={(e) => {
                const value = e.currentTarget.value;
                if (value) {
                  setCategory.mutate({
                    transactionId: props.row.id,
                    categoryId: value,
                    applyToMerchant: false,
                  });
                }
              }}
            >
              <option value="" disabled>
                Uncategorized
              </option>
              <For each={props.categories}>
                {(category) => <option value={category.id}>{category.name}</option>}
              </For>
            </select>
          </div>
          <Show when={props.row.amount < 0}>
            <button
              type="button"
              class={[
                "btn-quiet min-h-10 px-3",
                { "border-action text-action": splitOpen() || props.row.allocationParts > 0 },
              ]}
              aria-expanded={splitOpen() ? "true" : "false"}
              aria-controls={editorId}
              onClick={() => setSplitOpen((open) => !open)}
            >
              <Icon icon={Split} size={16} />
              {splitOpen()
                ? "Hide split"
                : props.row.allocationParts > 0
                  ? `Split (${props.row.allocationParts})`
                  : "Split"}
            </button>
          </Show>
        </div>
      </div>

      <div class="mt-2 flex flex-wrap items-center gap-2 xl:ml-[calc(6.5rem+1rem)]">
        <Show
          when={source()}
          fallback={<span class="text-xs text-ink-faint">Not categorized yet</span>}
        >
          {(meta) => (
            <span
              class={`inline-flex items-center gap-1 rounded-control border px-2 py-0.5 text-xs font-medium ${meta().class}`}
            >
              <Icon icon={meta().icon} size={13} strokeWidth={2} />
              {meta().label}
              <Show when={props.row.categorySource !== "user" && props.row.confidence !== null}>
                <span class="figures">{Math.round((props.row.confidence ?? 0) * 100)}%</span>
              </Show>
            </span>
          )}
        </Show>
        <Show when={savedKey() > 0}>
          <For each={[savedKey()]}>{() => <SavedStamp label="Category saved" />}</For>
        </Show>
      </div>

      <Show when={offer()}>
        {(current) => (
          <div class="arrive mt-3 flex flex-wrap items-center gap-3 rounded-control bg-action-tint p-3 text-sm xl:ml-[calc(6.5rem+1rem)]">
            <span class="min-w-0 flex-1">
              {plural(current().count, "other transaction")} from this merchant{" "}
              {current().count === 1 ? "has" : "have"} a different category.
            </span>
            <div class="flex gap-2">
              <button type="button" class="btn-ghost min-h-10" onClick={() => setOffer(null)}>
                Dismiss
              </button>
              <button
                type="button"
                class="btn-primary min-h-10"
                disabled={setCategory.isPending}
                onClick={() =>
                  setCategory.mutate({
                    transactionId: props.row.id,
                    categoryId: current().categoryId,
                    applyToMerchant: true,
                  })
                }
              >
                Apply to them
              </button>
            </div>
          </div>
        )}
      </Show>

      <div class="xl:ml-[calc(6.5rem+1rem)]">
        <FieldError message={error()} />
      </div>

      <Show when={splitOpen()}>
        <div id={editorId} class="arrive mt-3 xl:ml-[calc(6.5rem+1rem)]">
          <AllocationEditor transactionId={props.row.id} onSaved={() => void invalidate()} />
        </div>
      </Show>
    </li>
  );
}
