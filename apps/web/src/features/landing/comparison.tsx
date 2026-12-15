import { Check, Minus } from "lucide";
import { For, Show } from "solid-js";

import Icon from "~/components/icon";

import { ALTERNATIVES, COMPARISON, type ComparisonCell } from "./content";

function CellView(props: { cell: ComparisonCell }) {
  return (
    <span class="flex items-start gap-1.5">
      <Show when={props.cell.yes}>
        <Icon icon={Check} size={16} strokeWidth={2.25} class="mt-0.5 text-mint" />
      </Show>
      <Show when={props.cell.no}>
        <Icon icon={Minus} size={16} strokeWidth={2.25} class="mt-0.5 text-ink-faint" />
      </Show>
      <span>{props.cell.text}</span>
    </span>
  );
}

export function Comparison() {
  return (
    <section aria-labelledby="compare-title" class="mt-20">
      <h2 id="compare-title" class="text-2xl font-semibold">
        AttijariFlare and the alternatives
      </h2>
      <p class="mt-2 max-w-[64ch] text-ink-soft">
        Good apps, built for banks that offer an API. Here is how they compare when your bank
        account is in Morocco.
      </p>
      <div class="relative mt-6 overflow-x-auto rounded-panel border border-rule bg-paper-raised">
        <table class="w-full min-w-[46rem] border-collapse text-left text-sm">
          <caption class="sr-only">
            AttijariFlare compared with YNAB, Monarch and a spreadsheet
          </caption>
          <thead>
            <tr class="border-b border-rule">
              <th scope="col" class="w-[22%] p-4 font-medium text-ink-soft">
                <span class="sr-only">Feature</span>
              </th>
              <th scope="col" class="w-[22%] bg-flare-tint p-4 font-semibold text-ink">
                AttijariFlare
              </th>
              <For each={ALTERNATIVES}>
                {(alternative) => (
                  <th scope="col" class="p-4 font-semibold">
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
                  <th scope="row" class="p-4 align-top font-medium">
                    {row.label}
                  </th>
                  <td class="bg-flare-tint/60 p-4 align-top font-medium">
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
