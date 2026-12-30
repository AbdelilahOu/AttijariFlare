import { Meta, Title } from "@solidjs/meta";
import type { RouteDefinition } from "@solidjs/router";
import { httpStatus } from "@solidjs/web";

import BrandMark from "~/components/brand-mark";

export const route = {
  preload: () => httpStatus(404),
} satisfies RouteDefinition;

export default function NotFound() {
  return (
    <div class="flex min-h-[60vh] flex-col items-start justify-center gap-6 px-4 sm:items-center sm:text-center">
      <Title>Page not found - AttijariFlare</Title>
      <Meta name="robots" content="noindex, nofollow" />
      <span class="grid size-14 place-items-center rounded-panel border border-rule bg-rail text-rail-ink">
        <BrandMark size={28} />
      </span>
      <div>
        <p class="eyebrow">404</p>
        <h1 class="mt-2 font-serif text-2xl font-normal lg:text-3xl">Page not found</h1>
        <p class="mt-2 max-w-[44ch] text-sm text-ink-soft">
          This address does not match any page. Check the link, or go back to the app.
        </p>
      </div>
      <a href="/chat" class="btn-primary">
        Go to workspace
      </a>
    </div>
  );
}
