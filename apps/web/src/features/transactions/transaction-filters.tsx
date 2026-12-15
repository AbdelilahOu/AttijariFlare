import { transactionTypes } from "@attijari-flare/api/enums";
import { For } from "solid-js";

import { formatMonth, formatPeriod } from "~/lib/format";

import { typeLabel } from "./model";

export type FilterStatementOption = {
  id: string;
  fileName: string;
  periodStart: string | null;
  periodEnd: string | null;
};

export function TransactionFilterFields(props: {
  idPrefix: string;
  month: string;
  categoryId: string;
  statementId: string;
  type: string;
  months: readonly string[];
  categories: readonly { id: string; name: string }[];
  statements: readonly FilterStatementOption[];
  onMonthChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onStatementChange: (value: string) => void;
  onTypeChange: (value: string) => void;
}) {
  return (
    <>
      <label class="block" for={`${props.idPrefix}-month`}>
        <span class="field-label">Month</span>
        <select
          id={`${props.idPrefix}-month`}
          class="field-select"
          value={props.month}
          onChange={(e) => props.onMonthChange(e.currentTarget.value)}
        >
          <option value="">All months</option>
          <For each={props.months}>
            {(value) => <option value={value}>{formatMonth(value)}</option>}
          </For>
        </select>
      </label>
      <label class="block" for={`${props.idPrefix}-category`}>
        <span class="field-label">Category</span>
        <select
          id={`${props.idPrefix}-category`}
          class="field-select"
          value={props.categoryId}
          onChange={(e) => props.onCategoryChange(e.currentTarget.value)}
        >
          <option value="">All categories</option>
          <option value="none">Uncategorized</option>
          <For each={props.categories}>
            {(category) => <option value={category.id}>{category.name}</option>}
          </For>
        </select>
      </label>
      <label class="block" for={`${props.idPrefix}-statement`}>
        <span class="field-label">Statement</span>
        <select
          id={`${props.idPrefix}-statement`}
          class="field-select"
          value={props.statementId}
          onChange={(e) => props.onStatementChange(e.currentTarget.value)}
        >
          <option value="">All statements</option>
          <For each={props.statements}>
            {(statement) => (
              <option value={statement.id}>
                {statement.periodStart
                  ? formatPeriod(statement.periodStart, statement.periodEnd)
                  : statement.fileName}
              </option>
            )}
          </For>
        </select>
      </label>
      <label class="block" for={`${props.idPrefix}-type`}>
        <span class="field-label">Type</span>
        <select
          id={`${props.idPrefix}-type`}
          class="field-select"
          value={props.type}
          onChange={(e) => props.onTypeChange(e.currentTarget.value)}
        >
          <option value="">All types</option>
          <For each={[...transactionTypes]}>
            {(value) => <option value={value}>{typeLabel(value)}</option>}
          </For>
        </select>
      </label>
    </>
  );
}
