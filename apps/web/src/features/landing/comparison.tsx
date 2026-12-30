import { Check, Minus } from "lucide";
import { For, Show } from "solid-js";

import Icon from "~/components/icon";

import { ALTERNATIVES, COMPARISON, type ComparisonCell } from "./content";

function CellView(props: { cell: ComparisonCell }) {
  return (
    <span class="flex items-start gap-2">
      <Show when={props.cell.yes}>
        <Icon icon={Check} size={15} strokeWidth={2.25} class="mt-0.5 shrink-0 text-mint" />
      </Show>
      <Show when={props.cell.no}>
        <Icon icon={Minus} size={15} strokeWidth={2} class="mt-0.5 shrink-0 text-ink-faint" />
      </Show>
      <span>{props.cell.text}</span>
    </span>
  );
}

export function Comparison() {
  return (
    <section
      id="compare"
      aria-labelledby="compare-title"
      class="scroll-mt-16 border-t border-rule py-16 sm:py-24"
    >
      <div class="max-w-2xl">
        <p class="eyebrow">Comparison</p>
        <h2
          id="compare-title"
          class="mt-3 font-serif text-3xl font-normal tracking-[-0.025em] sm:text-[2.5rem]"
        >
          AttijariFlare and the alternatives.
        </h2>
        <p class="mt-3 text-ink-soft">
          Good apps, built for banks that offer an API. Here is how they compare when your bank
          account is in Morocco.
        </p>
      </div>

      <div class="relative mt-10 overflow-x-auto rounded-panel border border-rule bg-paper-card">
        <table class="w-full min-w-[46rem] border-collapse text-left text-sm">
          <caption class="sr-only">
            AttijariFlare compared with YNAB, Monarch and a spreadsheet
          </caption>
          <thead>
            <tr class="border-b border-rule bg-paper-sunken/70">
              <th
                scope="col"
                class="w-[22%] p-4 font-mono text-[0.6875rem] font-medium tracking-[0.06em] text-ink-soft uppercase"
              >
                Feature
              </th>
              <th
                scope="col"
                class="w-[24%] border-x border-rule bg-paper-raised p-4 font-semibold text-ink"
              >
                AttijariFlare
              </th>
              <For each={ALTERNATIVES}>
                {(alternative) => (
                  <th scope="col" class="p-4 font-medium text-ink">
                    <Show when={alternative.href} fallback={alternative.name}>
                      {(href) => (
                        <a class="link" href={href()} rel="noopener" target="_blank">
                          {alternative.name}
                          <span class="sr-only"> (opens in a new tab)</span>
                        </a>
                      )}
                    </Show>
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody>
            <For each={COMPARISON}>
              {(row) => (
                <tr class="border-b border-rule last:border-0">
                  <th scope="row" class="p-4 align-top font-medium text-ink">
                    {row.label}
                  </th>
                  <td class="border-x border-rule bg-paper-raised/70 p-4 align-top font-medium text-ink">
                    <CellView cell={row.us} />
                  </td>
                  <For each={row.them}>
                    {(cell) => (
                      <td class="p-4 align-top text-ink-soft">
                        <CellView cell={cell} />
                      </td>
                    )}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
      <p class="mt-3 text-xs text-ink-faint">
        Facts about other apps come from their official websites as of November 2026; prices are in
        US dollars. If your bank offers an API, those apps will sync it for you. Ours will not. It
        reads the PDF, and it is rather proud of it.
      </p>
    </section>
  );
}
