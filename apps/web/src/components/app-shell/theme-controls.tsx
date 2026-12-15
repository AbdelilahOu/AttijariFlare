import type { IconNode } from "lucide";
import { Monitor, Moon, Sun } from "lucide";
import { For } from "solid-js";

import Icon from "~/components/icon";
import { setTheme, theme, type ThemeChoice } from "~/lib/theme";

const THEME_OPTIONS: { value: ThemeChoice; label: string; icon: IconNode }[] = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

export function ThemeCycleButton() {
  const next = (): ThemeChoice =>
    theme() === "system" ? "light" : theme() === "light" ? "dark" : "system";
  const current = () => THEME_OPTIONS.find((option) => option.value === theme())!;
  return (
    <button
      type="button"
      class="btn-icon btn-ghost"
      aria-label={`Theme: ${current().label}. Switch theme`}
      onClick={() => setTheme(next())}
    >
      <Icon icon={current().icon} />
    </button>
  );
}

export function ThemePicker() {
  return (
    <fieldset>
      <legend class="mb-1.5 text-xs text-ink-faint">Theme</legend>
      <div class="grid grid-cols-3 gap-1 rounded-control bg-paper-sunken p-1">
        <For each={THEME_OPTIONS}>
          {(option) => (
            <button
              type="button"
              aria-pressed={theme() === option.value ? "true" : "false"}
              class={[
                "flex min-h-9 items-center justify-center gap-1.5 rounded-[0.5rem] text-xs transition-colors duration-150",
                theme() === option.value
                  ? "bg-paper-raised font-medium text-ink shadow-raised"
                  : "text-ink-soft hover:text-ink",
              ]}
              onClick={() => setTheme(option.value)}
            >
              <Icon icon={option.icon} size={15} />
              {option.label}
            </button>
          )}
        </For>
      </div>
    </fieldset>
  );
}
