import { useLocation } from "@solidjs/router";
import { type Element, For, onSettled, Show } from "solid-js";

import Guilloche from "~/components/guilloche";
import Icon from "~/components/icon";
import { SignupPauseBanner } from "~/features/auth/signup-pause";
import { useSession } from "~/lib/auth-client";
import { syncTheme } from "~/lib/theme";

import { AccountMenu } from "./account-menu";
import { NAV, PUBLIC_PATHS } from "./nav-items";
import { ThemeCycleButton } from "./theme-controls";

export default function Shell(props: { children: Element }) {
  const location = useLocation();
  const isPublic = () => PUBLIC_PATHS.has(location.pathname);
  onSettled(() => syncTheme());

  return (
    <>
      <a
        href="#main"
        class="sr-only z-50 rounded-control bg-action px-4 py-2 text-action-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Show when={!isPublic()} fallback={<PublicLayout>{props.children}</PublicLayout>}>
        <AppLayout>{props.children}</AppLayout>
      </Show>
    </>
  );
}

function Wordmark(props: { class?: string }) {
  return (
    <a
      href="/"
      class={`inline-flex items-center gap-2.5 rounded-control font-semibold ${props.class ?? ""}`}
    >
      <span class="grid size-8 place-items-center rounded-full bg-flare/15 text-flare">
        <Guilloche class="size-7" />
      </span>
      <span class="text-[1.0625rem] tracking-[-0.01em] max-[379px]:text-[0.9375rem]">
        AttijariFlare
      </span>
    </a>
  );
}

function PublicLayout(props: { children: Element }) {
  const session = useSession();
  const location = useLocation();
  return (
    <div class="flex min-h-svh flex-col">
      <SignupPauseBanner />
      <header class="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6">
        <Wordmark class="text-ink" />
        <div class="flex items-center gap-1">
          <ThemeCycleButton />
          <Show
            when={!session().isPending && session().data}
            fallback={
              <Show when={location.pathname !== "/login"}>
                <a href="/login?mode=signin" class="btn-quiet">
                  Sign in
                </a>
              </Show>
            }
          >
            <a href="/chat" class="btn-primary px-3 sm:px-4">
              <span class="sm:hidden">Open</span>
              <span class="hidden sm:inline">Open the app</span>
            </a>
          </Show>
        </div>
      </header>
      <main id="main" class="flex-1">
        {props.children}
      </main>
    </div>
  );
}

function AppLayout(props: { children: Element }) {
  const location = useLocation();
  const isActive = (href: string) =>
    location.pathname === href || location.pathname.startsWith(`${href}/`);

  return (
    <div class="min-h-svh lg:pl-[var(--rail-width)]">
      <SignupPauseBanner />
      {/* Desktop rail */}
      <aside class="fixed inset-y-0 left-0 z-30 hidden w-[var(--rail-width)] flex-col overflow-hidden border-r border-sidebar-line bg-sidebar text-sidebar-ink lg:flex">
        <Guilloche
          draw
          class="pointer-events-none absolute -bottom-24 -left-28 size-[26rem] text-flare/25"
        />
        <div class="relative px-5 pt-6 pb-8">
          <Wordmark class="text-sidebar-ink" />
        </div>
        <nav aria-label="Main" class="relative flex-1 px-3">
          <ul class="space-y-1">
            <For each={NAV}>
              {(item) => (
                <li>
                  <a
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    class={[
                      "flex min-h-11 items-center gap-3 rounded-control px-3 text-[0.9375rem] transition-colors duration-150",
                      isActive(item.href)
                        ? "bg-sidebar-active font-medium text-sidebar-ink [&>svg]:text-flare"
                        : "text-sidebar-ink-soft hover:bg-sidebar-active hover:text-sidebar-ink",
                    ]}
                  >
                    <Icon icon={item.icon} />
                    {item.label}
                  </a>
                </li>
              )}
            </For>
          </ul>
        </nav>
        <div class="relative border-t border-sidebar-line bg-sidebar p-3">
          <AccountMenu placement="rail" />
        </div>
      </aside>

      {/* Phone and tablet top bar */}
      <header class="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-rule bg-paper/90 px-4 py-2 backdrop-blur-md sm:px-6 lg:hidden">
        <Wordmark class="text-ink" />
        <AccountMenu placement="bar" />
      </header>

      <main
        id="main"
        class="mx-auto w-full max-w-6xl px-4 pt-5 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-10 lg:pt-10 lg:pb-16"
      >
        {props.children}
      </main>

      {/* Phone and tablet tab bar */}
      <nav
        aria-label="Main"
        class="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-paper-raised/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <ul class="mx-auto grid max-w-2xl grid-cols-5">
          <For each={NAV}>
            {(item) => (
              <li>
                <a
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  class={[
                    "flex min-h-14 flex-col items-center justify-center gap-0.5 px-0.5 text-[0.6875rem] leading-tight transition-colors duration-150",
                    isActive(item.href) ? "font-medium text-ink" : "text-ink-faint hover:text-ink",
                  ]}
                >
                  <span
                    class={[
                      "grid h-7 w-12 place-items-center rounded-full transition-colors duration-200",
                      { "bg-flare-tint text-flare": isActive(item.href) },
                    ]}
                  >
                    <Icon icon={item.icon} size={20} />
                  </span>
                  <span class="max-w-full truncate">{item.short}</span>
                </a>
              </li>
            )}
          </For>
        </ul>
      </nav>
    </div>
  );
}
