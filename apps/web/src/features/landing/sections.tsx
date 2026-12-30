import { Check, FileText, Plus, Split } from "lucide";
import { For, Show } from "solid-js";

import BrandMark from "~/components/brand-mark";
import Icon from "~/components/icon";
import { Money } from "~/components/ui";
import { SIGNUPS_ENABLED } from "~/lib/signups";

import { FAQ, FEATURES, PRIVACY, STEPS } from "./content";
import { PrimaryCta } from "./hero";

export function Thesis() {
  return (
    <section aria-labelledby="thesis-title" class="border-t border-rule py-14 sm:py-16">
      <div class="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12">
        <div class="flex items-center gap-2.5 lg:items-start lg:pt-1">
          <span class="grid size-8 place-items-center rounded-control border border-rule bg-paper-sunken text-ink">
            <Icon icon={FileText} size={16} />
          </span>
          <p class="eyebrow">Why PDF statements</p>
        </div>
        <div>
          <h2 id="thesis-title" class="text-2xl font-medium tracking-[-0.025em] sm:text-3xl">
            No bank API. <span class="text-ink-soft">No problem.</span>
          </h2>
          <p class="mt-4 max-w-[66ch] text-ink-soft">
            Most budgeting apps plug straight into your bank through an open banking API. In Morocco
            there is no such API to plug into. So AttijariFlare reads your PDF statement, like it is
            2009. It works better than it sounds, and it is exactly why it works for Moroccan
            accounts without ever asking for your bank password.
          </p>
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-title"
      class="scroll-mt-16 border-t border-rule py-16 sm:py-24"
    >
      <div class="max-w-2xl">
        <p class="eyebrow">How it works</p>
        <h2
          id="how-title"
          class="mt-3 font-serif text-3xl font-normal tracking-[-0.025em] sm:text-[2.5rem]"
        >
          From the PDF on your phone to a month you can read.
        </h2>
        <p class="mt-3 text-ink-soft">
          Four quiet steps. Every extracted line is checked mathematically before it enters your
          ledger.
        </p>
      </div>

      <div class="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start lg:gap-12">
        <ol class="divide-y divide-rule border-y border-rule">
          <For each={STEPS}>
            {(step, index) => (
              <li class="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 py-5">
                <span class="figures font-mono text-xs font-medium text-ink-faint pt-0.5">
                  0{index() + 1}
                </span>
                <div>
                  <div class="flex items-center gap-2">
                    <h3 class="font-medium text-ink">{step.title}</h3>
                    <Icon icon={step.icon} size={15} class="text-ink-faint" />
                  </div>
                  <p class="mt-1.5 max-w-[54ch] text-sm text-ink-soft">{step.text}</p>
                </div>
              </li>
            )}
          </For>
        </ol>

        <BalanceCheckMockup />
      </div>
    </section>
  );
}

function BalanceCheckMockup() {
  const rows = [
    { label: "Opening balance", value: 2340000 },
    { label: "Sum of 21 extracted rows", value: 368812 },
    { label: "Closing balance on PDF", value: 2708812 },
  ];
  return (
    <figure class="rounded-panel border border-rule bg-paper-raised p-5 sm:p-6">
      <div class="flex items-center justify-between gap-3 border-b border-rule pb-3.5">
        <div>
          <p class="eyebrow">Reconciliation check</p>
          <p class="mt-1 text-sm font-medium text-ink">releve-octobre.pdf</p>
        </div>
        <span class="rounded-control border border-rule bg-paper-card px-2 py-0.5 font-mono text-[0.6875rem] text-ink-soft">
          MAD
        </span>
      </div>
      <figcaption class="sr-only">Example balance check with made-up figures</figcaption>
      <dl class="mt-4 space-y-3 text-sm">
        <For each={rows}>
          {(row) => (
            <div class="flex items-baseline justify-between gap-4">
              <dt class="text-ink-soft">{row.label}</dt>
              <dd>
                <Money centimes={row.value} class="font-medium text-ink" />
              </dd>
            </div>
          )}
        </For>
      </dl>
      <div class="mt-5 flex items-center justify-between gap-3 rounded-control border border-mint/25 bg-mint-tint px-3.5 py-2.5 text-xs font-medium text-mint">
        <span class="flex items-center gap-1.5">
          <Icon icon={Check} size={15} strokeWidth={2.25} />
          Totals match. Statement parsed.
        </span>
        <span class="figures font-mono">Δ 0,00</span>
      </div>
    </figure>
  );
}

export function Features() {
  return (
    <section
      id="features"
      aria-labelledby="features-title"
      class="scroll-mt-16 border-t border-rule py-16 sm:py-24"
    >
      <div class="max-w-2xl">
        <p class="eyebrow">Capabilities</p>
        <h2
          id="features-title"
          class="mt-3 font-serif text-3xl font-normal tracking-[-0.025em] sm:text-[2.5rem]"
        >
          Built for how money moves in Morocco.
        </h2>
        <p class="mt-3 text-ink-soft">
          French and Arabic bank labels, cash withdrawals from ATMs, and SQL-backed reporting that
          never lets a language model guess a total.
        </p>
      </div>

      {/* Midday-inspired hairline architectural bento grid */}
      <div class="mt-12 grid overflow-hidden rounded-panel border border-rule bg-rule gap-px md:grid-cols-6">
        <For each={FEATURES}>
          {(feature, index) => {
            const wide = () => index() < 2;
            return (
              <article
                class={[
                  "flex flex-col justify-between bg-paper-card p-6 sm:p-7",
                  wide() ? "md:col-span-3" : "md:col-span-2",
                ]}
              >
                <div>
                  <div class="flex items-center justify-between gap-3">
                    <span class="grid size-9 place-items-center rounded-control border border-rule bg-paper-sunken text-ink">
                      <Icon icon={feature.icon} size={18} />
                    </span>
                    <span class="font-mono text-[0.6875rem] text-ink-faint">0{index() + 1}</span>
                  </div>
                  <h3 class="mt-5 text-base font-semibold tracking-[-0.015em] text-ink">
                    {feature.title}
                  </h3>
                  <p class="mt-2 text-sm leading-relaxed text-ink-soft">{feature.text}</p>
                </div>

                {/* Subtle embedded visual detail on the cash-split card */}
                <Show when={feature.icon === Split}>
                  <div class="mt-5 rounded-control border border-rule bg-paper-raised p-3 text-xs">
                    <div class="flex items-center justify-between text-ink-soft">
                      <span>RETRAIT GAB · 1 000,00 MAD</span>
                      <span class="font-medium text-mint">Fully split</span>
                    </div>
                    <div class="mt-2 flex h-1.5 overflow-hidden rounded-[1px] bg-paper-sunken">
                      <span class="w-[52%] bg-ink" />
                      <span class="w-[28%] bg-ink/50" />
                      <span class="w-[20%] bg-mint" />
                    </div>
                  </div>
                </Show>
              </article>
            );
          }}
        </For>
      </div>
    </section>
  );
}

const PRIVACY_TAGS = ["01 · ZERO CREDENTIALS", "02 · EU JURISDICTION", "03 · FULL DELETION"];

export function Privacy() {
  return (
    <section aria-labelledby="privacy-title" class="border-t border-rule py-16 sm:py-24">
      <div class="max-w-2xl">
        <p class="eyebrow">Privacy &amp; architecture</p>
        <h2
          id="privacy-title"
          class="mt-3 font-serif text-3xl font-normal tracking-[-0.025em] sm:text-[2.5rem]"
        >
          Your statements stay yours.
        </h2>
      </div>

      <ul class="mt-10 grid overflow-hidden rounded-panel border border-rule bg-rule gap-px md:grid-cols-3">
        <For each={PRIVACY}>
          {(item, index) => (
            <li class="bg-paper-card p-6 sm:p-7">
              <div class="flex items-center justify-between gap-2">
                <p class="eyebrow">{PRIVACY_TAGS[index()]}</p>
                <Icon icon={item.icon} size={17} class="text-ink-faint" />
              </div>
              <h3 class="mt-4 text-base font-semibold text-ink">{item.title}</h3>
              <p class="mt-2 text-sm leading-relaxed text-ink-soft">{item.text}</p>
            </li>
          )}
        </For>
      </ul>
    </section>
  );
}

export function Faq() {
  return (
    <section aria-labelledby="faq-title" class="border-t border-rule py-16 sm:py-24">
      <div class="grid gap-10 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-14">
        <div>
          <p class="eyebrow">FAQ</p>
          <h2 id="faq-title" class="mt-3 font-serif text-3xl font-normal tracking-[-0.025em]">
            Common questions
          </h2>
          <p class="mt-3 text-sm text-ink-soft">
            Everything about compatibility, privacy, and running your own instance on Cloudflare.
          </p>
        </div>
        <div class="divide-y divide-rule border-y border-rule">
          <For each={FAQ}>
            {(item) => (
              <details class="group">
                <summary class="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-medium text-ink select-none sm:text-base [&::-webkit-details-marker]:hidden">
                  <h3>{item.question}</h3>
                  <span
                    class="grid size-7 shrink-0 place-items-center rounded-control border border-rule bg-paper-raised text-ink-soft transition-transform duration-200 group-open:rotate-45"
                    aria-hidden="true"
                  >
                    <Icon icon={Plus} size={15} strokeWidth={1.75} />
                  </span>
                </summary>
                <p class="max-w-[66ch] pb-5 text-sm leading-relaxed text-ink-soft">{item.answer}</p>
              </details>
            )}
          </For>
        </div>
      </div>
    </section>
  );
}

export function ClosingCall(props: { signedIn: boolean }) {
  return (
    <section
      aria-labelledby="closing-title"
      class="relative my-16 overflow-hidden rounded-panel border border-rule bg-rail px-6 py-12 text-rail-ink sm:my-24 sm:px-12 sm:py-16"
    >
      <div class="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
        <div>
          <div class="flex items-center gap-2.5">
            <BrandMark size={18} class="text-rail-ink" />
            <span class="font-mono text-[0.6875rem] tracking-[0.09em] text-rail-ink-soft uppercase">
              Get started
            </span>
          </div>
          <h2
            id="closing-title"
            class="mt-4 max-w-[20ch] font-serif text-3xl leading-[1.1] font-normal tracking-[-0.025em] sm:text-4xl"
          >
            Read your next statement in minutes.
          </h2>
          <p class="mt-3 max-w-[48ch] text-sm text-rail-ink-soft sm:text-base">
            Upload last month's PDF and see where every dirham went, with totals computed in SQL.
          </p>
        </div>
        <div class="flex flex-wrap gap-3">
          <PrimaryCta signedIn={props.signedIn} inverted class="min-h-11 px-5" />
          <Show when={!props.signedIn && SIGNUPS_ENABLED}>
            <a
              href="/login?mode=signin"
              class="btn min-h-11 border border-rail-line px-5 text-rail-ink hover:bg-rail-surface"
            >
              Sign in
            </a>
          </Show>
        </div>
      </div>
    </section>
  );
}
