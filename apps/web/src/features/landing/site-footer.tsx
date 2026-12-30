import { useQuery } from "@tanstack/solid-query";
import { Show } from "solid-js";

import BrandMark from "~/components/brand-mark";
import { SELF_HOST_URL, SIGNUPS_ENABLED } from "~/lib/signups";
import { orpc } from "~/utils/orpc";

export function SiteFooter() {
  const healthCheck = useQuery(() => ({
    ...orpc.healthCheck.queryOptions(),
    enabled: typeof window !== "undefined",
    deferStream: true,
  }));
  const isConnected = () => healthCheck.data === "OK";

  return (
    <footer class="overflow-hidden border-t border-rule bg-paper-raised/60">
      <div class="mx-auto w-full max-w-6xl px-4 pt-12 pb-8 sm:px-6 sm:pt-16">
        <div class="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_repeat(2,minmax(0,1fr))]">
          <div>
            <div class="flex items-center gap-2.5">
              <BrandMark size={20} class="text-ink" />
              <span class="text-base font-semibold tracking-[-0.015em] text-ink">
                AttijariFlare
              </span>
            </div>
            <p class="mt-3 max-w-[38ch] text-sm text-ink-soft">
              Open-source personal finance ledger for Moroccan Attijariwafa bank PDF statements.
              Built in Morocco. Not affiliated with Attijariwafa bank.
            </p>
            <div class="mt-5 inline-flex items-center gap-2 rounded-control border border-rule bg-paper-card px-2.5 py-1 text-xs text-ink-soft">
              <span
                class={[
                  "inline-block size-2 rounded-full",
                  healthCheck.isPending ? "bg-saffron" : isConnected() ? "bg-mint" : "bg-garnet",
                ]}
                aria-hidden="true"
              />
              <span role="status" class="font-mono text-[0.6875rem]">
                {healthCheck.isPending
                  ? "Checking service"
                  : isConnected()
                    ? "System status: Operational"
                    : "Service unreachable"}
              </span>
            </div>
          </div>

          <nav aria-label="Product">
            <p class="eyebrow">Product</p>
            <ul class="mt-4 space-y-2.5 text-sm text-ink-soft">
              <li>
                <a class="transition-colors hover:text-ink" href="#how-it-works">
                  How it works
                </a>
              </li>
              <li>
                <a class="transition-colors hover:text-ink" href="#features">
                  Capabilities
                </a>
              </li>
              <li>
                <a class="transition-colors hover:text-ink" href="#compare">
                  Compare
                </a>
              </li>
              <li>
                <a class="transition-colors hover:text-ink" href="#faq-title">
                  Questions
                </a>
              </li>
            </ul>
          </nav>

          <nav aria-label="Resources">
            <p class="eyebrow">Resources</p>
            <ul class="mt-4 space-y-2.5 text-sm text-ink-soft">
              <li>
                <a class="transition-colors hover:text-ink" href="/login?mode=signin">
                  Sign in
                </a>
              </li>
              <li>
                <Show
                  when={SIGNUPS_ENABLED}
                  fallback={
                    <a class="transition-colors hover:text-ink" href={SELF_HOST_URL} rel="noopener">
                      Self-host on Cloudflare
                    </a>
                  }
                >
                  <a class="transition-colors hover:text-ink" href="/login">
                    Create an account
                  </a>
                </Show>
              </li>
              <li>
                <a class="transition-colors hover:text-ink" href="/privacy">
                  Privacy notice
                </a>
              </li>
              <li>
                <a
                  class="transition-colors hover:text-ink"
                  href="https://github.com/AbdelilahOu/AttijariFlare"
                  rel="noopener"
                  target="_blank"
                >
                  Source code on GitHub
                  <span class="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            </ul>
          </nav>
        </div>

        {/* Midday-inspired large architectural footer wordmark */}
        <div
          class="mt-14 select-none border-t border-rule pt-8 pb-3 text-center font-serif text-[clamp(3rem,12vw,9.5rem)] leading-[1] tracking-[-0.04em] text-ink/[0.06]"
          aria-hidden="true"
        >
          AttijariFlare
        </div>
      </div>
    </footer>
  );
}
