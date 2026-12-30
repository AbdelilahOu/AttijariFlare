import type { StatementSummary } from "@attijari-flare/api/modules/statements/statements.service";
import { CircleCheck, CloudUpload, FileText, ShieldCheck } from "lucide";
import { createSignal, For, Show } from "solid-js";

import Icon from "~/components/icon";
import { StatusBadge } from "~/components/ui";

import { formatFileSize, type UploadItem } from "./upload-client";

export function UploadDropzone(props: { onFiles: (list: FileList | null | undefined) => void }) {
  const [dragging, setDragging] = createSignal(false);
  let fileInput: HTMLInputElement | undefined;

  return (
    <>
      <div
        role="button"
        tabindex="0"
        aria-describedby="upload-hint"
        class={[
          "group relative flex cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-panel border-2 border-dashed px-6 py-10 text-center transition-[background-color,border-color] duration-200 sm:py-14",
          dragging()
            ? "border-action bg-action-tint"
            : "border-rule-strong bg-paper-raised hover:border-action/60",
        ]}
        onClick={() => fileInput?.click()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            fileInput?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          props.onFiles(event.dataTransfer?.files);
        }}
      >
        <span
          class={[
            "grid size-12 place-items-center rounded-control border border-rule bg-action text-action-ink transition-transform duration-300",
            dragging() ? "-translate-y-1 scale-105" : "group-hover:-translate-y-0.5",
          ]}
        >
          <Icon icon={CloudUpload} size={22} />
        </span>
        <div>
          <p class="text-base font-semibold">
            {dragging() ? "Drop to upload" : "Drop Attijari PDF statements here"}
          </p>
          <p id="upload-hint" class="mt-1 text-sm text-ink-soft">
            or <span class="font-medium text-ink underline">choose files</span>. PDF, up to 10 MB
            each.
          </p>
        </div>
        <input
          ref={(element) => {
            fileInput = element;
          }}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          class="hidden"
          onChange={(event) => {
            props.onFiles(event.currentTarget.files);
            event.currentTarget.value = "";
          }}
        />
      </div>
      <p class="flex items-center gap-2 text-xs text-ink-faint">
        <Icon icon={ShieldCheck} size={14} />
        Statements are stored and processed on Cloudflare as described in the{" "}
        <a class="link" href="/privacy">
          privacy notice
        </a>
        .
      </p>
    </>
  );
}

export function UploadQueueList(props: {
  items: readonly UploadItem[];
  statementById: (id: string | undefined) => StatementSummary | undefined;
}) {
  return (
    <Show when={props.items.length > 0}>
      <ul class="space-y-2" aria-label="Uploads">
        <For each={props.items}>
          {(item) => (
            <li class="arrive panel p-3.5">
              <div class="flex items-center gap-3 text-sm">
                <span
                  class={[
                    "grid size-9 shrink-0 place-items-center rounded-control border transition-colors duration-200",
                    item.state === "error"
                      ? "border-garnet/25 bg-garnet-tint text-garnet"
                      : item.state === "done"
                        ? "border-mint/25 bg-mint-tint text-mint"
                        : "border-rule bg-paper-sunken text-ink",
                  ]}
                >
                  <Icon icon={item.state === "done" ? CircleCheck : FileText} size={17} />
                </span>
                <div class="min-w-0 flex-1">
                  <div class="flex items-baseline justify-between gap-3">
                    <span class="truncate font-medium">{item.name}</span>
                    <span class="figures shrink-0 text-xs text-ink-faint">
                      {formatFileSize(item.size)}
                    </span>
                  </div>
                  <div
                    class="mt-2 h-1.5 w-full overflow-hidden rounded-[1px] bg-paper-sunken"
                    role="progressbar"
                    aria-label={`Upload of ${item.name}`}
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-valuenow={item.state === "error" ? 0 : item.progress}
                  >
                    <div
                      class={[
                        "meter h-full w-full rounded-[1px]",
                        item.state === "error"
                          ? "bg-garnet"
                          : item.state === "done"
                            ? "bg-mint"
                            : "bg-action",
                      ]}
                      style={{
                        transform: `scaleX(${item.state === "error" ? 1 : item.progress / 100})`,
                      }}
                    />
                  </div>
                  <div class="mt-1.5 flex min-h-6 flex-wrap items-center gap-2 text-xs text-ink-soft">
                    <Show when={item.state === "queued"}>Waiting</Show>
                    <Show when={item.state === "uploading"}>
                      <span class="figures">Uploading {item.progress}%</span>
                    </Show>
                    <Show when={item.state === "done" && !props.statementById(item.statementId)}>
                      Uploaded
                    </Show>
                    <Show when={item.state === "error"}>
                      <span class="text-garnet">{item.error}</span>
                    </Show>
                    <Show when={props.statementById(item.statementId)}>
                      {(statement) => <StatusBadge status={statement().status} />}
                    </Show>
                  </div>
                </div>
              </div>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
}
