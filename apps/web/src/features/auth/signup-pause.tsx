import { ShieldAlert } from "lucide";
import { Show } from "solid-js";

import Icon from "~/components/icon";
import { SELF_HOST_URL, SIGNUPS_ENABLED } from "~/lib/signups";

/** Site-wide notice while sign-ups are paused for the CNDP declaration. Not dismissible. */
export function SignupPauseBanner() {
  return (
    <Show when={!SIGNUPS_ENABLED}>
      <div role="status" class="border-b border-rule bg-paper-sunken text-ink">
        <div class="mx-auto flex w-full max-w-6xl items-center justify-center gap-2 px-4 py-2 text-xs sm:px-6">
          <Icon icon={ShieldAlert} size={14} class="shrink-0 text-saffron" />
          <p class="text-ink-soft">
            New sign-ups are paused while we complete our CNDP declaration (Morocco).{" "}
            <a
              href={SELF_HOST_URL}
              class="font-medium text-ink underline decoration-rule-strong underline-offset-2 hover:decoration-ink"
              rel="noopener"
            >
              Self-host on your own Cloudflare account →
            </a>
          </p>
        </div>
      </div>
    </Show>
  );
}

export function SignupPausedPanel(props: { onSwitchToSignIn: () => void }) {
  return (
    <div class="w-full">
      <p class="eyebrow">Hosted instance</p>
      <h1 class="mt-2 font-serif text-2xl font-normal lg:text-3xl">Sign-ups are paused</h1>
      <p class="mt-3 text-sm leading-relaxed text-ink-soft">
        We are completing our declaration with the CNDP, Morocco's data protection authority, under
        law 09-08. Until it is done, no new accounts can be created here. Existing accounts can
        still sign in.
      </p>
      <p class="mt-3 text-sm leading-relaxed text-ink-soft">
        Want to use AttijariFlare now? It is open source: fork it and self-host it on your own
        Cloudflare account, on the free tier.
      </p>
      <div class="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" class="btn-primary" onClick={props.onSwitchToSignIn}>
          Sign in
        </button>
        <a href={SELF_HOST_URL} class="btn-quiet" rel="noopener">
          Self-host it
        </a>
      </div>
    </div>
  );
}
