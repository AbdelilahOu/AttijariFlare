import { ShieldCheck } from "lucide";
import { createSignal, Show } from "solid-js";

import Icon from "~/components/icon";

export function ConsentNotice(props: { pending: boolean; error?: string; onAccept: () => void }) {
  const [checked, setChecked] = createSignal(false);
  return (
    <div class="panel space-y-4 p-5" role="region" aria-labelledby="consent-title">
      <div class="flex items-start gap-3">
        <span class="grid size-9 shrink-0 place-items-center rounded-control border border-rule bg-paper-sunken text-ink">
          <Icon icon={ShieldCheck} size={18} />
        </span>
        <div>
          <h3 id="consent-title" class="font-semibold">
            Before your first upload
          </h3>
          <p class="mt-1 text-sm text-ink-soft">
            A bank statement holds your balances, every transaction and the names of people you pay
            or who pay you. The PDF is kept in private storage on Cloudflare, outside Morocco, and
            read by Cloudflare Workers AI to extract and categorize your transactions. Only your
            account can see the results, and you can delete any statement or your whole account at
            any time.
          </p>
          <p class="mt-2 text-sm">
            <a class="link" href="/privacy" target="_blank" rel="noopener">
              Read the privacy notice
              <span class="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </div>
      <label class="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
        <input
          type="checkbox"
          class="mt-0.5 size-5 shrink-0 accent-action"
          checked={checked()}
          onChange={(event) => setChecked(event.currentTarget.checked)}
        />
        <span>
          I have read the privacy notice and agree that my statements are stored and processed as it
          describes.
        </span>
      </label>
      <Show when={props.error}>
        <p class="text-sm text-garnet">{props.error}</p>
      </Show>
      <button
        type="button"
        class="btn-primary"
        disabled={!checked() || props.pending}
        onClick={() => props.onAccept()}
      >
        {props.pending ? "Saving" : "Accept and continue"}
      </button>
    </div>
  );
}
