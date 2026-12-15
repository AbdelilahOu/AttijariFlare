import { ArrowDown } from "lucide";
import { For, Show } from "solid-js";

import Guilloche from "~/components/guilloche";
import Icon from "~/components/icon";
import { Money } from "~/components/ui";
import { SELF_HOST_URL, SIGNUPS_ENABLED } from "~/lib/signups";

import { EXAMPLE_LINES } from "./content";

export function PrimaryCta(props: { signedIn: boolean; class?: string }) {
  return (
    <Show
      when={props.signedIn}
      fallback={
        <Show
          when={SIGNUPS_ENABLED}
          fallback={
            <>
              <a href="/login?mode=signin" class={`btn-primary ${props.class ?? ""}`}>
                Sign in
              </a>
              <a
                href={SELF_HOST_URL}
                rel="noopener"
                class="btn border border-rail-line text-rail-ink hover:bg-rail-line"
              >
                Self-host it
              </a>
            </>
          }
        >
          <a href="/login" class={`btn-primary ${props.class ?? ""}`}>
            Create a free account
          </a>
        </Show>
      }
    >
      <a href="/chat" class={`btn-primary ${props.class ?? ""}`}>
        Open the app
      </a>
    </Show>
  );
}

export function Hero(props: { signedIn: boolean }) {
  return (
    <section
      aria-labelledby="hero-title"
      class="relative overflow-hidden rounded-[1.25rem] bg-rail px-6 py-10 text-rail-ink sm:px-10 sm:py-14 lg:px-14 lg:py-16"
    >
      <Guilloche
        draw
        class="pointer-events-none absolute -right-32 -bottom-40 size-[34rem] text-flare/35 sm:-right-20 sm:-bottom-28"
      />
      <div class="relative grid gap-10 lg:grid-cols-[minmax(0,1fr)_25rem] lg:items-center">
        <div>
          <p class="text-sm font-medium text-flare-soft">
            For Attijariwafa bank accounts in Morocco
          </p>
          <h1
            id="hero-title"
            class="mt-3 max-w-[17ch] text-3xl leading-[1.08] font-semibold sm:text-[2.75rem]"
          >
            Your bank statement, turned into a budget in MAD.
          </h1>
          <p class="mt-5 max-w-[52ch] text-rail-ink-soft">
            Upload the monthly PDF from the Attijari mobile app. AI reads every line, checks it
            against your balances and sorts it into categories, French and Arabic labels included.
            Then split those cash withdrawals into what they really paid for.
          </p>
          <p class="mt-3 max-w-[52ch] text-sm text-rail-ink-soft" lang="fr">
            Suivi des dépenses au Maroc à partir de votre relevé de compte PDF, budget en MAD.
          </p>
          <div class="mt-8 flex flex-wrap gap-3">
            <PrimaryCta signedIn={props.signedIn} />
            <a
              href="#how-it-works"
              class="btn border border-rail-line text-rail-ink hover:bg-rail-line"
            >
              <Icon icon={ArrowDown} size={18} />
              See how it works
            </a>
          </div>
        </div>
        <HeroMockup />
      </div>
    </section>
  );
}

function HeroMockup() {
  return (
    <figure class="rounded-panel bg-paper-raised p-4 text-ink shadow-overlay">
      <figcaption class="mb-3 flex items-baseline justify-between text-xs text-ink-faint">
        <span>October, example</span>
        <span>Made-up figures</span>
      </figcaption>
      <dl class="grid grid-cols-2 gap-3 rounded-control bg-paper-sunken p-3">
        <div>
          <dt class="text-xs text-ink-soft">Money in</dt>
          <dd class="mt-0.5 text-lg font-semibold">
            <Money centimes={1250000} signed currency={false} />
          </dd>
        </div>
        <div>
          <dt class="text-xs text-ink-soft">Money out</dt>
          <dd class="mt-0.5 text-lg font-semibold">
            <Money centimes={-168130} currency={false} />
          </dd>
        </div>
      </dl>
      <ul class="mt-2 divide-y divide-rule">
        <For each={EXAMPLE_LINES}>
          {(line) => (
            <li class="flex items-start justify-between gap-3 py-2.5">
              <div class="min-w-0">
                <p class="truncate text-sm font-medium" dir="auto">
                  {line.text}
                </p>
                <p class="mt-0.5 flex items-center gap-1.5 text-xs text-ink-soft">
                  <span class="figures">{line.date}</span>
                  <span
                    class="inline-block size-2 rounded-full"
                    style={{ background: line.color }}
                    aria-hidden="true"
                  />
                  {line.category}
                </p>
              </div>
              <Money centimes={line.amount} signed class="shrink-0 text-sm font-semibold" />
            </li>
          )}
        </For>
      </ul>
    </figure>
  );
}
