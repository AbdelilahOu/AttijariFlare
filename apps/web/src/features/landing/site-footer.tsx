import { useQuery } from "@tanstack/solid-query";
import { Banknote } from "lucide";
import { Show } from "solid-js";

import Icon from "~/components/icon";
import { SELF_HOST_URL, SIGNUPS_ENABLED } from "~/lib/signups";
import { orpc } from "~/utils/orpc";

export function SiteFooter() {
  const healthCheck = useQuery(() => ({
    ...orpc.healthCheck.queryOptions(),
    deferStream: true,
  }));
  const isConnected = () => healthCheck.data === "OK";

  return (
    <footer class="border-t border-rule">
      <div class="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm text-ink-soft sm:px-6">
        <p class="flex items-center gap-2">
          <Icon icon={Banknote} size={18} class="text-flare" />
          AttijariFlare, made in Morocco. Not affiliated with Attijariwafa bank.
        </p>
        <nav aria-label="Footer" class="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a class="hover:text-ink hover:underline" href="/login?mode=signin">
            Sign in
          </a>
          <Show
            when={SIGNUPS_ENABLED}
            fallback={
              <a class="hover:text-ink hover:underline" href={SELF_HOST_URL} rel="noopener">
                Self-host it
              </a>
            }
          >
            <a class="hover:text-ink hover:underline" href="/login">
              Create an account
            </a>
          </Show>
          <a class="hover:text-ink hover:underline" href="#faq-title">
            Questions
          </a>
          <a class="hover:text-ink hover:underline" href="/privacy">
            Privacy
          </a>
          <a
            class="hover:text-ink hover:underline"
            href="https://github.com/AbdelilahOu/AttijariFlare"
            rel="noopener"
            target="_blank"
          >
            Source code on GitHub
            <span class="sr-only"> (opens in a new tab)</span>
          </a>
          <span class="flex items-center gap-2 text-xs">
            <span
              class={[
                "inline-block size-2 rounded-full",
                healthCheck.isPending ? "bg-saffron" : isConnected() ? "bg-mint" : "bg-garnet",
              ]}
              aria-hidden="true"
            />
            <span role="status">
              {healthCheck.isPending
                ? "Checking the service"
                : isConnected()
                  ? "Service online"
                  : "Service unreachable"}
            </span>
          </span>
        </nav>
      </div>
    </footer>
  );
}
