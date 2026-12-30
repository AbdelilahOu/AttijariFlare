import {
  ArrowRight,
  ArrowUp,
  Check,
  FileText,
  MessagesSquare,
  ReceiptText,
  Split,
  Tags,
} from "lucide";
import { For, Show } from "solid-js";

import BrandMark from "~/components/brand-mark";
import Icon from "~/components/icon";
import { Money } from "~/components/ui";
import { SELF_HOST_URL, SIGNUPS_ENABLED } from "~/lib/signups";

import { EXAMPLE_LINES } from "./content";

export function PrimaryCta(props: { signedIn: boolean; inverted?: boolean; class?: string }) {
  const primaryClass = () =>
    props.inverted
      ? `btn bg-[#f7f6f3] text-[#111110] hover:bg-[#e5e3dd] ${props.class ?? ""}`
      : `btn-primary ${props.class ?? ""}`;
  const secondaryClass = () =>
    props.inverted
      ? "btn border border-rail-line text-rail-ink hover:bg-rail-surface"
      : "btn-quiet";

  return (
    <Show
      when={props.signedIn}
      fallback={
        <Show
          when={SIGNUPS_ENABLED}
          fallback={
            <>
              <a href="/login?mode=signin" class={primaryClass()}>
                Sign in
                <Icon icon={ArrowRight} size={15} />
              </a>
              <a href={SELF_HOST_URL} rel="noopener" class={secondaryClass()}>
                Self-host on Cloudflare
              </a>
            </>
          }
        >
          <a href="/login" class={primaryClass()}>
            Create a free account
            <Icon icon={ArrowRight} size={15} />
          </a>
        </Show>
      }
    >
      <a href="/chat" class={primaryClass()}>
        Open workspace
        <Icon icon={ArrowRight} size={15} />
      </a>
    </Show>
  );
}

export function Hero(props: { signedIn: boolean }) {
  return (
    <section aria-labelledby="hero-title" class="pt-12 pb-16 sm:pt-20 sm:pb-24">
      <div class="mx-auto max-w-3xl text-center">
        <p class="eyebrow">For Attijariwafa bank statements · Morocco · MAD</p>
        <h1
          id="hero-title"
          class="mt-5 font-serif text-[2.375rem] leading-[1.06] font-normal tracking-[-0.03em] text-ink sm:text-[3.5rem] lg:text-[4.25rem]"
        >
          Your bank statement, <span class="text-ink-soft">turned into clarity in MAD.</span>
        </h1>
        <p class="mx-auto mt-6 max-w-[54ch] text-base text-ink-soft sm:text-[1.0625rem]">
          Upload the monthly PDF from the Attijari mobile app. AI reads every row, verifies it
          against your opening and closing balances, sorts French and Arabic labels into categories,
          and splits cash withdrawals into what they really paid for.
        </p>
        <p class="mt-2.5 text-xs text-ink-faint" lang="fr">
          Suivi des dépenses au Maroc à partir de votre relevé de compte PDF, budget en MAD.
        </p>

        <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
          <PrimaryCta signedIn={props.signedIn} class="min-h-11 px-5" />
          <a href="#how-it-works" class="btn-quiet min-h-11 px-5">
            See how it works
          </a>
        </div>

        <p class="mt-5 font-mono text-[0.6875rem] tracking-[0.04em] text-ink-faint">
          OPEN SOURCE · ZERO BANK CREDENTIALS · EU-HOSTED ON CLOUDFLARE
        </p>
      </div>

      <HeroWorkspacePreview />
    </section>
  );
}

const PREVIEW_NAV = [MessagesSquare, FileText, ReceiptText, Split, Tags];

function HeroWorkspacePreview() {
  return (
    <figure class="mt-12 rounded-panel border border-rule bg-paper-raised p-2 shadow-raised sm:mt-16 sm:p-3">
      <figcaption class="sr-only">
        Preview of the AttijariFlare workspace showing monthly cashflow totals and categorized
        transactions with example figures in MAD
      </figcaption>
      <div class="overflow-hidden rounded-[0.25rem] border border-rule bg-paper-card">
        {/* Window top bar */}
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-rule bg-paper-raised/70 px-4 py-2.5">
          <div class="flex items-center gap-2.5">
            <BrandMark size={16} class="text-ink" />
            <span class="text-xs font-medium text-ink">AttijariFlare</span>
            <span class="text-rule-strong">/</span>
            <span class="font-mono text-[0.6875rem] text-ink-soft">OCTOBER · EXAMPLE LEDGER</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="inline-flex items-center gap-1.5 rounded-control border border-mint/25 bg-mint-tint px-2 py-0.5 font-mono text-[0.6875rem] font-medium text-mint">
              <Icon icon={Check} size={12} strokeWidth={2.25} />
              BALANCE VERIFIED
            </span>
            <span class="hidden font-mono text-[0.6875rem] text-ink-faint sm:inline">
              MADE-UP FIGURES
            </span>
          </div>
        </div>

        <div class="grid md:grid-cols-[3.25rem_minmax(0,1fr)]">
          {/* Midday-style slim icon rail */}
          <div
            class="hidden flex-col items-center gap-1.5 border-r border-rule bg-sidebar py-3 md:flex"
            aria-hidden="true"
          >
            <For each={PREVIEW_NAV}>
              {(NavIcon, index) => (
                <span
                  class={[
                    "grid size-8 place-items-center rounded-control",
                    index() === 2 ? "bg-sidebar-active text-ink" : "text-ink-faint",
                  ]}
                >
                  <Icon icon={NavIcon} size={16} />
                </span>
              )}
            </For>
          </div>

          {/* Workspace body */}
          <div class="min-w-0">
            {/* KPI strip */}
            <dl class="grid grid-cols-1 divide-y divide-rule border-b border-rule sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div class="px-5 py-4">
                <dt class="eyebrow">Money in</dt>
                <dd class="mt-1.5 text-xl font-semibold tracking-[-0.02em]">
                  <Money centimes={1250000} signed />
                </dd>
                <p class="mt-1 text-xs text-ink-faint">Salary &amp; incoming transfers</p>
              </div>
              <div class="px-5 py-4">
                <dt class="eyebrow">Money out</dt>
                <dd class="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-ink">
                  <Money centimes={-168130} />
                </dd>
                <p class="mt-1 text-xs text-ink-faint">4 categorized lines · 1 cash split</p>
              </div>
              <div class="px-5 py-4">
                <dt class="eyebrow">Net cashflow</dt>
                <dd class="mt-1.5 text-xl font-semibold tracking-[-0.02em]">
                  <Money centimes={1081870} signed />
                </dd>
                <p class="mt-1 text-xs text-ink-faint">Reconciled against closing balance</p>
              </div>
            </dl>

            {/* Transaction table */}
            <div class="overflow-x-auto">
              <div
                class="hidden grid-cols-[5.5rem_minmax(0,1fr)_11.5rem_8.5rem] gap-4 border-b border-rule bg-paper-sunken/70 px-5 py-2 font-mono text-[0.6875rem] font-medium tracking-[0.06em] text-ink-soft uppercase sm:grid"
                aria-hidden="true"
              >
                <span>Date</span>
                <span>Description</span>
                <span>Category</span>
                <span class="text-right">Amount</span>
              </div>
              <ul class="divide-y divide-rule">
                <For each={EXAMPLE_LINES}>
                  {(line) => (
                    <li class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-3 text-sm transition-colors hover:bg-paper-raised/60 sm:grid-cols-[5.5rem_minmax(0,1fr)_11.5rem_8.5rem]">
                      <span class="figures hidden text-xs text-ink-soft sm:block">{line.date}</span>
                      <div class="min-w-0">
                        <p class="truncate font-medium text-ink" dir="auto">
                          {line.text}
                        </p>
                        <p class="mt-0.5 flex items-center gap-2 text-xs text-ink-faint sm:hidden">
                          <span class="figures">{line.date}</span>
                          <span>·</span>
                          <span>{line.category}</span>
                        </p>
                      </div>
                      <span class="hidden items-center gap-2 text-xs text-ink-soft sm:inline-flex">
                        <span
                          class="inline-block size-2 shrink-0 rounded-[2px]"
                          style={{ background: line.color }}
                          aria-hidden="true"
                        />
                        <span class="truncate">{line.category}</span>
                      </span>
                      <div class="text-right">
                        <Money centimes={line.amount} signed class="font-medium" />
                      </div>
                    </li>
                  )}
                </For>
              </ul>
            </div>

            {/* Inline AI assistant bar preview */}
            <div class="flex items-center justify-between gap-3 border-t border-rule bg-paper-raised/50 px-5 py-3">
              <div class="flex min-w-0 items-center gap-2.5 text-xs text-ink-soft">
                <Icon icon={MessagesSquare} size={15} class="shrink-0 text-ink-faint" />
                <span class="truncate">
                  "How much did I spend on groceries and cash splits in October?"
                </span>
              </div>
              <span
                class="grid size-7 shrink-0 place-items-center rounded-control bg-action text-action-ink"
                aria-hidden="true"
              >
                <Icon icon={ArrowUp} size={14} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
