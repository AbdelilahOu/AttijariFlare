import { useLocation } from "@solidjs/router";
import { type Element, For, onSettled, Show } from "solid-js";

import BrandMark from "~/components/brand-mark";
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
      class={`inline-flex items-center gap-2.5 rounded-control font-semibold transition-opacity hover:opacity-80 ${props.class ?? ""}`}
    >
      <span class="grid size-7 place-items-center rounded-control border border-rule bg-rail text-rail-ink">
        <BrandMark size={16} />
      </span>
      <span class="text-[0.9375rem] tracking-[-0.02em]">AttijariFlare</span>
    </a>
  );
}

function PublicLayout(props: { children: Element }) {
  const session = useSession();
  const location = useLocation();
  const isHome = () => location.pathname === "/";

  return (
    <div class="flex min-h-svh flex-col">
      <SignupPauseBanner />
      <header class="sticky top-0 z-30 border-b border-rule bg-paper/90 backdrop-blur-md">
        <div class="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div class="flex items-center gap-8">
            <Wordmark class="text-ink" />
            <Show when={isHome()}>
              <nav
                aria-label="Sections"
                class="hidden items-center gap-6 text-sm text-ink-soft md:flex"
              >
                <a href="#how-it-works" class="transition-colors hover:text-ink">
                  How it works
                </a>
                <a href="#features" class="transition-colors hover:text-ink">
                  Capabilities
                </a>
                <a href="#compare" class="transition-colors hover:text-ink">
                  Compare
                </a>
                <a href="/privacy" class="transition-colors hover:text-ink">
                  Privacy
                </a>
              </nav>
            </Show>
          </div>

          <div class="flex items-center gap-2">
            <ThemeCycleButton />
            <span class="hidden h-4 w-px bg-rule sm:inline-block" aria-hidden="true" />
            <Show
              when={!session().isPending && session().data}
              fallback={
                <Show when={location.pathname !== "/login"}>
                  <a
                    href="/login?mode=signin"
                    class="btn-primary min-h-9 px-3.5 text-xs sm:text-sm"
                  >
                    Sign in
                  </a>
                </Show>
              }
            >
              <a href="/chat" class="btn-primary min-h-9 px-3.5 text-xs sm:text-sm">
                <span class="sm:hidden">Open</span>
                <span class="hidden sm:inline">Open workspace</span>
              </a>
            </Show>
          </div>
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
      <aside class="fixed inset-y-0 left-0 z-30 hidden w-[var(--rail-width)] flex-col border-r border-sidebar-line bg-sidebar text-sidebar-ink lg:flex">
        <div class="flex h-14 items-center border-b border-sidebar-line px-4">
          <Wordmark class="text-sidebar-ink" />
        </div>
        <nav aria-label="Main" class="flex-1 px-2.5 py-4">
          <p class="eyebrow mb-2 px-2.5">Workspace</p>
          <ul class="space-y-0.5">
            <For each={NAV}>
              {(item) => (
                <li>
                  <a
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    class={[
                      "flex min-h-9 items-center gap-2.5 rounded-control px-2.5 text-sm transition-colors duration-150",
                      isActive(item.href)
                        ? "bg-sidebar-active font-medium text-sidebar-ink"
                        : "text-sidebar-ink-soft hover:bg-sidebar-active/60 hover:text-sidebar-ink",
                    ]}
                  >
                    <Icon
                      icon={item.icon}
                      size={17}
                      class={isActive(item.href) ? "text-sidebar-ink" : "text-ink-faint"}
                    />
                    {item.label}
                  </a>
                </li>
              )}
            </For>
          </ul>
        </nav>
        <div class="border-t border-sidebar-line bg-sidebar p-2.5">
          <AccountMenu placement="rail" />
        </div>
      </aside>

      {/* Phone and tablet top bar */}
      <header class="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-rule bg-paper/90 px-4 backdrop-blur-md sm:px-6 lg:hidden">
        <Wordmark class="text-ink" />
        <AccountMenu placement="bar" />
      </header>

      <main
        id="main"
        class="mx-auto w-full max-w-5xl px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-10 lg:pt-10 lg:pb-16"
      >
        {props.children}
      </main>

      {/* Phone and tablet tab bar */}
      <nav
        aria-label="Main"
        class="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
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
                      "grid h-7 w-11 place-items-center rounded-control transition-colors duration-150",
                      { "bg-sidebar-active text-ink": isActive(item.href) },
                    ]}
                  >
                    <Icon icon={item.icon} size={18} />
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
