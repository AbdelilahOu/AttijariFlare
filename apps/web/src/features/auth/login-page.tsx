import { useLocation } from "@solidjs/router";
import { Check } from "lucide";
import { createSignal, Match, Show, Switch } from "solid-js";

import BrandMark from "~/components/brand-mark";
import Icon from "~/components/icon";
import Seo from "~/components/seo";
import SignInForm from "~/features/auth/sign-in-form";
import SignUpForm from "~/features/auth/sign-up-form";
import { SignupPausedPanel } from "~/features/auth/signup-pause";
import { SIGNUPS_ENABLED } from "~/lib/signups";

export default function Login() {
  // "/login?mode=signin" opens the sign-in form; the default is sign-up, or the
  // paused-sign-ups explanation when SIGNUPS_ENABLED is off.
  const location = useLocation();
  const [showSignIn, setShowSignIn] = createSignal(
    new URLSearchParams(location.search).get("mode") === "signin",
  );

  return (
    <>
      <Seo
        title={
          SIGNUPS_ENABLED
            ? "Sign in or create an account - AttijariFlare"
            : "Sign in - AttijariFlare"
        }
        description={
          SIGNUPS_ENABLED
            ? "Create a free AttijariFlare account to track spending from your Attijariwafa bank PDF statements in MAD, or sign in."
            : "Sign in to AttijariFlare. New sign-ups are paused while the CNDP declaration is completed; you can self-host AttijariFlare on your own Cloudflare account."
        }
        path="/login"
      />
      <div class="mx-auto grid w-full max-w-6xl gap-8 px-4 pt-6 pb-14 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16 lg:pt-12">
        <aside class="hidden overflow-hidden rounded-panel border border-rule bg-rail p-10 text-rail-ink lg:flex lg:min-h-[34rem] lg:flex-col lg:justify-between">
          <div class="flex items-center gap-2.5">
            <BrandMark size={20} class="text-rail-ink" />
            <span class="font-mono text-[0.6875rem] tracking-[0.09em] text-rail-ink-soft uppercase">
              AttijariFlare · Personal Ledger
            </span>
          </div>

          <div>
            <p class="max-w-[18ch] font-serif text-3xl leading-[1.12] font-normal tracking-[-0.02em] sm:text-4xl">
              Every dirham from your statements, in its place.
            </p>
            <p class="mt-4 max-w-[44ch] text-sm leading-relaxed text-rail-ink-soft">
              Upload the monthly Attijariwafa PDF, verify the balance check, and ask plain questions
              about where your money went.
            </p>

            <div class="mt-8 rounded-control border border-rail-line bg-rail-surface p-4 text-xs">
              <div class="flex items-center justify-between text-rail-ink-soft">
                <span class="font-mono uppercase tracking-[0.06em]">Reconciliation</span>
                <span class="inline-flex items-center gap-1 font-mono text-mint-on-rail">
                  <Icon icon={Check} size={13} strokeWidth={2.25} />
                  VERIFIED
                </span>
              </div>
              <p class="figures mt-2 font-mono text-sm text-rail-ink">
                Opening + Extracted rows = Closing balance
              </p>
            </div>
          </div>
        </aside>

        <div class="flex items-center lg:py-8">
          <Switch>
            <Match when={showSignIn()}>
              <SignInForm onSwitchToSignUp={() => setShowSignIn(false)} />
            </Match>
            <Match when={!showSignIn()}>
              <Show
                when={SIGNUPS_ENABLED}
                fallback={<SignupPausedPanel onSwitchToSignIn={() => setShowSignIn(true)} />}
              >
                <SignUpForm onSwitchToSignIn={() => setShowSignIn(true)} />
              </Show>
            </Match>
          </Switch>
        </div>
      </div>
    </>
  );
}
