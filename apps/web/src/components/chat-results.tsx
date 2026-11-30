import type { ChatUIMessage } from "@attijari-flare/api/chat/agent";
import { Scale, TrendingDown, TrendingUp, Wallet } from "lucide";
import type { IconNode } from "lucide";
import { type Element, For, Match, Show, Switch } from "solid-js";

import Icon from "~/components/icon";
import { type BarItem, CategoryBars } from "~/components/report-charts";
import { Money, Spinner, StatusBadge } from "~/components/ui";
import { formatDayMonth, formatMonth, formatPeriod, plural } from "~/lib/format";

type Part = ChatUIMessage["parts"][number];
type ToolPart = Extract<Part, { type: `tool-${string}` }>;
type Output<T extends ToolPart["type"]> = NonNullable<
  Extract<ToolPart, { type: T; state: "output-available" }>["output"]
>;

const TOOL_LABELS: Record<ToolPart["type"], string> = {
  "tool-recentTransactions": "Looking up recent transactions",
  "tool-searchTransactions": "Searching transactions",
  "tool-biggestTransactions": "Finding the largest transactions",
  "tool-spendByCategory": "Adding up spend by category",
  "tool-monthlyTotals": "Adding up monthly totals",
  "tool-statements": "Listing statements",
};

export function isToolPart(part: Part): part is ToolPart {
  return part.type in TOOL_LABELS;
}

/** One tool call: a status line while it runs, then its result as a table or chart. */
export function ToolResult(props: { part: ToolPart }) {
  return (
    <Switch>
      <Match when={props.part.state === "output-error"}>
        <p class="text-sm text-garnet">Could not load this data.</p>
      </Match>
      <Match when={props.part.state !== "output-available"}>
        <p role="status" class="flex items-center gap-2 text-sm text-ink-soft">
          <Spinner class="size-4" />
          {TOOL_LABELS[props.part.type]}
        </p>
      </Match>
      <Match when={props.part.state === "output-available" && props.part}>
        {(part) => <ToolOutput part={part()} />}
      </Match>
    </Switch>
  );
}

function ToolOutput(props: { part: ToolPart }) {
  const output = () => (props.part as { output: unknown }).output;
  return (
    <Switch>
      <Match
        when={
          props.part.type === "tool-recentTransactions" ||
          props.part.type === "tool-searchTransactions" ||
          props.part.type === "tool-biggestTransactions"
        }
      >
        <TransactionTable output={output() as Output<"tool-searchTransactions">} />
      </Match>
      <Match when={props.part.type === "tool-spendByCategory"}>
        <SpendResult output={output() as Output<"tool-spendByCategory">} />
      </Match>
      <Match when={props.part.type === "tool-monthlyTotals"}>
        <MonthlyResult output={output() as Output<"tool-monthlyTotals">} />
      </Match>
      <Match when={props.part.type === "tool-statements"}>
        <StatementsResult output={output() as Output<"tool-statements">} />
      </Match>
    </Switch>
  );
}

function ResultPanel(props: { title: string; children: Element }) {
  return (
    <figure class="panel overflow-hidden">
      <figcaption class="border-b border-rule px-4 py-2.5 text-xs font-medium text-ink-soft">
        {props.title}
      </figcaption>
      {props.children}
    </figure>
  );
}

function TransactionTable(props: { output: Output<"tool-searchTransactions"> }) {
  return (
    <Show
      when={props.output.items.length > 0}
      fallback={<p class="text-sm text-ink-soft">No matching transactions.</p>}
    >
      <ResultPanel
        title={
          props.output.total > props.output.items.length
            ? `${props.output.items.length} of ${plural(props.output.total, "transaction")}`
            : plural(props.output.total, "transaction")
        }
      >
        <ul class="divide-y divide-rule">
          <For each={props.output.items}>
            {(row) => (
              <li class="flex items-center gap-3 px-4 py-2.5 text-sm">
                <span class="figures w-14 shrink-0 text-ink-soft">
                  {formatDayMonth(row.bookingDate)}
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate" dir="auto">
                    {row.description}
                  </span>
                  <span class="flex items-center gap-1.5 text-xs text-ink-faint">
                    <span
                      class="inline-block size-2 rounded-full bg-ink-faint"
                      style={{ "background-color": row.categoryColor ?? undefined }}
                      aria-hidden="true"
                    />
                    {row.category ?? "Uncategorized"}
                  </span>
                </span>
                <Money centimes={row.amount} signed class="shrink-0 font-medium" />
              </li>
            )}
          </For>
        </ul>
        <div class="border-t border-rule px-4 py-2 text-right">
          <a href="/transactions" class="link text-sm">
            All transactions
          </a>
        </div>
      </ResultPanel>
    </Show>
  );
}

function SpendResult(props: { output: Output<"tool-spendByCategory"> }) {
  const items = (): BarItem[] => {
    const bars: BarItem[] = props.output.categories.map((category) => ({
      key: category.categoryId,
      label: category.name,
      amount: category.amount,
      color: category.color,
    }));
    if (props.output.unallocatedCash > 0) {
      bars.push({
        key: "unallocated-cash",
        label: "Unallocated cash",
        amount: props.output.unallocatedCash,
        barClass: "bg-saffron",
        href: "/withdrawals",
      });
    }
    if (props.output.uncategorized > 0) {
      bars.push({
        key: "uncategorized",
        label: "Uncategorized",
        amount: props.output.uncategorized,
        barClass: "bg-ink-faint",
      });
    }
    return bars;
  };
  const range = () =>
    props.output.from === props.output.to
      ? formatMonth(props.output.from)
      : `${formatMonth(props.output.from)} to ${formatMonth(props.output.to)}`;

  return (
    <ResultPanel title={`Spend by category, ${range()}`}>
      <div class="space-y-4 p-4">
        <p class="text-2xl font-semibold tracking-[-0.01em]">
          <Money centimes={props.output.total} />
        </p>
        <Show
          when={items().length > 0}
          fallback={<p class="text-sm text-ink-soft">No spend in this range.</p>}
        >
          <CategoryBars items={items()} total={props.output.total} />
        </Show>
      </div>
    </ResultPanel>
  );
}

function StatCard(props: { icon: IconNode; label: string; children: Element }) {
  return (
    <div class="rounded-control bg-paper-sunken px-3 py-2.5">
      <dt class="flex items-center gap-1.5 text-xs text-ink-soft">
        <Icon icon={props.icon} size={14} />
        {props.label}
      </dt>
      <dd class="mt-1 text-base font-semibold">{props.children}</dd>
    </div>
  );
}

function MonthlyResult(props: { output: Output<"tool-monthlyTotals"> }) {
  const rows = () => [...props.output].reverse();
  return (
    <Show
      when={props.output.length > 0}
      fallback={<p class="text-sm text-ink-soft">No transactions in this range.</p>}
    >
      <ResultPanel title="Monthly totals">
        <ul class="divide-y divide-rule">
          <For each={rows()}>
            {(row) => (
              <li class="px-4 py-3">
                <p class="text-sm font-medium">
                  {formatMonth(row.month)}
                  <span class="ml-2 text-xs font-normal text-ink-faint">
                    {plural(row.transactionCount, "transaction")}
                  </span>
                </p>
                <dl class="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <StatCard icon={TrendingUp} label="Money in">
                    <Money centimes={row.moneyIn} signed currency={false} />
                  </StatCard>
                  <StatCard icon={TrendingDown} label="Money out">
                    <Money centimes={-Math.abs(row.moneyOut)} currency={false} />
                  </StatCard>
                  <StatCard icon={Scale} label="Net">
                    <Money centimes={row.net} signed currency={false} />
                  </StatCard>
                  <StatCard icon={Wallet} label="Closing balance">
                    <Show when={row.closingBalance !== null} fallback={<span>Unknown</span>}>
                      <Money centimes={row.closingBalance ?? 0} currency={false} />
                    </Show>
                  </StatCard>
                </dl>
              </li>
            )}
          </For>
        </ul>
      </ResultPanel>
    </Show>
  );
}

function StatementsResult(props: { output: Output<"tool-statements"> }) {
  return (
    <Show
      when={props.output.length > 0}
      fallback={<p class="text-sm text-ink-soft">No statements uploaded yet.</p>}
    >
      <ResultPanel title={plural(props.output.length, "statement")}>
        <ul class="divide-y divide-rule">
          <For each={props.output}>
            {(row) => (
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-sm">
                <span class="min-w-0 flex-1">
                  <span class="block truncate" dir="auto">
                    {row.fileName}
                  </span>
                  <span class="text-xs text-ink-faint">
                    {formatPeriod(row.periodStart, row.periodEnd)},{" "}
                    {plural(row.transactionCount, "transaction")}
                  </span>
                </span>
                <StatusBadge status={row.status} />
              </li>
            )}
          </For>
        </ul>
        <div class="border-t border-rule px-4 py-2 text-right">
          <a href="/upload" class="link text-sm">
            Manage statements
          </a>
        </div>
      </ResultPanel>
    </Show>
  );
}
