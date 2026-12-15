import { Check, FileText, Plus } from "lucide";
import { For, Show } from "solid-js";

import Guilloche from "~/components/guilloche";
import Icon from "~/components/icon";
import { Money } from "~/components/ui";
import { SIGNUPS_ENABLED } from "~/lib/signups";

import { FAQ, FEATURES, PRIVACY, STEPS } from "./content";
import { PrimaryCta } from "./hero";

export function Joke() {
  return (
    <section
      aria-labelledby="joke-title"
      class="mt-14 grid gap-4 border-y border-rule py-8 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-8"
    >
      <span class="grid size-14 place-items-center rounded-full bg-flare-tint text-flare">
        <Icon icon={FileText} size={26} />
      </span>
      <div>
        <h2 id="joke-title" class="text-xl font-semibold">
          No bank API? No problem.
        </h2>
        <p class="mt-2 max-w-[70ch] text-ink-soft">
          Most budgeting apps plug straight into your bank through an open banking API. In Morocco
          there is no such API to plug into. So AttijariFlare reads your PDF statement, like it is
          2009. It works better than it sounds, and it is exactly why it works for Moroccan
          accounts.
        </p>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" class="mt-16 scroll-mt-6">
      <h2 id="how-title" class="text-2xl font-semibold">
        How it works
      </h2>
      <p class="mt-2 max-w-[60ch] text-ink-soft">
        From the PDF on your phone to a month you can read, in four steps.
      </p>
      <ol class="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <For each={STEPS}>
          {(step, index) => (
            <li class="border-t border-rule-strong pt-4">
              <div class="flex items-center gap-3">
                <span class="figures grid size-8 place-items-center rounded-full bg-flare-tint text-sm font-semibold text-action">
                  {index() + 1}
                </span>
                <Icon icon={step.icon} class="text-ink-faint" />
              </div>
              <h3 class="mt-4 font-semibold">{step.title}</h3>
              <p class="mt-1.5 text-sm text-ink-soft">{step.text}</p>
            </li>
          )}
        </For>
      </ol>
    </section>
  );
}

export function Features() {
  const [lead, ...rest] = FEATURES;
  return (
    <section aria-labelledby="features-title" class="mt-20">
      <h2 id="features-title" class="text-2xl font-semibold">
        Built for how money moves in Morocco
      </h2>
      <div class="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Show when={lead}>
          {(feature) => (
            <article class="relative overflow-hidden rounded-panel bg-rail p-6 text-rail-ink sm:p-8">
              <Guilloche class="pointer-events-none absolute -top-20 -right-20 size-72 text-flare/25" />
              <span class="relative grid size-11 place-items-center rounded-full bg-flare text-flare-ink">
                <Icon icon={feature().icon} size={22} />
              </span>
              <h3 class="relative mt-5 text-xl font-semibold">{feature().title}</h3>
              <p class="relative mt-2 max-w-[52ch] text-rail-ink-soft">{feature().text}</p>
              <BalanceCheckMockup />
            </article>
          )}
        </Show>
        <ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
          <For each={rest}>
            {(feature) => (
              <li class="flex gap-4">
                <span class="grid size-10 shrink-0 place-items-center rounded-full bg-flare-tint text-action">
                  <Icon icon={feature.icon} size={20} />
                </span>
                <div>
                  <h3 class="font-semibold">{feature.title}</h3>
                  <p class="mt-1 text-sm text-ink-soft">{feature.text}</p>
                </div>
              </li>
            )}
          </For>
        </ul>
      </div>
    </section>
  );
}

function BalanceCheckMockup() {
  const rows = [
    { label: "Opening balance", value: 2340000 },
    { label: "Sum of 21 extracted rows", value: 368812 },
    { label: "Closing balance on the PDF", value: 2708812 },
  ];
  return (
    <figure class="relative mt-6 rounded-control bg-paper-raised p-4 text-sm text-ink">
      <figcaption class="sr-only">Example balance check with made-up figures</figcaption>
      <dl class="space-y-2">
        <For each={rows}>
          {(row) => (
            <div class="flex items-baseline justify-between gap-3">
              <dt class="text-ink-soft">{row.label}</dt>
              <dd>
                <Money centimes={row.value} class="font-medium" />
              </dd>
            </div>
          )}
        </For>
      </dl>
      <p class="mt-3 flex items-center gap-1.5 border-t border-rule pt-3 font-medium text-mint">
        <Icon icon={Check} size={16} strokeWidth={2.25} />
        Totals match. Statement parsed.
      </p>
    </figure>
  );
}

export function Privacy() {
  return (
    <section aria-labelledby="privacy-title" class="mt-20">
      <h2 id="privacy-title" class="text-2xl font-semibold">
        Privacy and trust
      </h2>
      <ul class="mt-8 grid gap-8 md:grid-cols-3">
        <For each={PRIVACY}>
          {(item) => (
            <li>
              <Icon icon={item.icon} size={24} class="text-action" />
              <h3 class="mt-3 font-semibold">{item.title}</h3>
              <p class="mt-1.5 text-sm text-ink-soft">{item.text}</p>
            </li>
          )}
        </For>
      </ul>
    </section>
  );
}

export function Faq() {
  return (
    <section aria-labelledby="faq-title" class="mt-20">
      <h2 id="faq-title" class="text-2xl font-semibold">
        Questions
      </h2>
      <div class="mt-6 divide-y divide-rule border-y border-rule">
        <For each={FAQ}>
          {(item) => (
            <details class="group">
              <summary class="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium select-none [&::-webkit-details-marker]:hidden">
                <h3 class="text-base">{item.question}</h3>
                <span
                  class="grid size-7 shrink-0 place-items-center rounded-full bg-paper-sunken text-ink-soft transition-transform duration-200 group-open:rotate-45"
                  aria-hidden="true"
                >
                  <Icon icon={Plus} size={16} strokeWidth={2} />
                </span>
              </summary>
              <p class="max-w-[70ch] pb-5 text-ink-soft">{item.answer}</p>
            </details>
          )}
        </For>
      </div>
    </section>
  );
}

export function ClosingCall(props: { signedIn: boolean }) {
  return (
    <section
      aria-labelledby="closing-title"
      class="relative mt-20 overflow-hidden rounded-[1.25rem] bg-rail px-6 py-10 text-rail-ink sm:px-10"
    >
      <Guilloche class="pointer-events-none absolute -top-24 -right-24 size-80 text-flare/25" />
      <div class="relative flex flex-wrap items-center justify-between gap-6">
        <div>
          <h2 id="closing-title" class="text-2xl font-semibold">
            Read your next statement in minutes
          </h2>
          <p class="mt-2 max-w-[48ch] text-rail-ink-soft">
            Upload last month's PDF and see where the dirhams went.
          </p>
        </div>
        <div class="flex flex-wrap gap-3">
          <PrimaryCta signedIn={props.signedIn} />
          <Show when={!props.signedIn && SIGNUPS_ENABLED}>
            <a
              href="/login?mode=signin"
              class="btn border border-rail-line text-rail-ink hover:bg-rail-line"
            >
              Sign in
            </a>
          </Show>
        </div>
      </div>
    </section>
  );
}
