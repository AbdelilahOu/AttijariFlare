import { ArrowUp, MessagesSquare, Square, SquarePen } from "lucide";
import { createEffect, createSignal, For, onCleanup, Show } from "solid-js";

import { isToolPart, ToolResult } from "~/features/chat/chat-results";
import Icon from "~/components/icon";
import Seo from "~/components/seo";
import { ErrorNotice, RequireSession } from "~/components/ui";
import { Chat, chatErrorMessage } from "~/features/chat/chat-client";

const SUGGESTIONS = [
  "Show my recent transactions",
  "How much did I spend by category this month?",
  "What were my biggest transfers out this year?",
  "Money in and out per month",
  "Which statements need my attention?",
];

export default function ChatRoute() {
  return (
    <>
      <Seo title="Chat - AttijariFlare" path="/chat" noindex />
      <RequireSession>
        <ChatPage />
      </RequireSession>
    </>
  );
}

function ChatPage() {
  const [chat, setChat] = createSignal(new Chat());
  onCleanup(() => chat().close());
  const [draft, setDraft] = createSignal("");
  let bottom: HTMLDivElement | undefined;

  const busy = () => chat().status === "submitted" || chat().status === "streaming";

  const newChat = () => {
    chat().close();
    setChat(new Chat());
  };

  createEffect(
    () => chat().messages.length + (chat().messages.at(-1)?.parts.length ?? 0),
    () => {
      bottom?.scrollIntoView({ block: "end" });
    },
  );

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy()) return;
    setDraft("");
    void chat().sendMessage({ text: trimmed });
  };

  return (
    <div class="mx-auto flex max-w-3xl flex-col">
      <div class="mb-6 flex items-end justify-between gap-3 border-b border-rule pb-4">
        <div>
          <p class="eyebrow">Assistant</p>
          <h1 class="mt-1 font-serif text-2xl font-normal tracking-[-0.02em] lg:text-3xl">
            Ask about your money
          </h1>
        </div>
        <Show when={chat().messages.length > 0}>
          <button
            type="button"
            class="btn-quiet min-h-9 px-3 text-xs"
            disabled={busy()}
            onClick={newChat}
          >
            <Icon icon={SquarePen} size={15} />
            New chat
          </button>
        </Show>
      </div>

      <Show when={chat().messages.length === 0}>
        <div class="rounded-panel border border-rule bg-paper-raised/50 p-6 sm:p-7">
          <div class="flex items-center gap-3">
            <span class="grid size-9 place-items-center rounded-control border border-rule bg-paper-card text-ink">
              <Icon icon={MessagesSquare} size={18} />
            </span>
            <div>
              <p class="font-medium text-ink">Ask a question about your statements</p>
              <p class="text-xs text-ink-soft">
                Totals are computed directly in SQL from your transactions. Conversations are never
                saved.
              </p>
            </div>
          </div>
          <ul class="mt-5 grid gap-2 sm:grid-cols-2">
            <For each={SUGGESTIONS}>
              {(suggestion) => (
                <li>
                  <button
                    type="button"
                    class="flex min-h-11 w-full items-center rounded-control border border-rule bg-paper-card px-3.5 py-2 text-left text-sm text-ink-soft transition-colors hover:border-rule-strong hover:bg-paper-raised hover:text-ink"
                    onClick={() => send(suggestion)}
                  >
                    {suggestion}
                  </button>
                </li>
              )}
            </For>
          </ul>
        </div>
      </Show>

      <ol class="space-y-6" aria-live="polite">
        <For each={chat().messages}>
          {(message) => (
            <li class={message.role === "user" ? "flex justify-end" : ""}>
              <Show
                when={message.role === "assistant"}
                fallback={
                  <p
                    class="max-w-[85%] rounded-panel bg-action px-4 py-2.5 whitespace-pre-wrap text-action-ink"
                    dir="auto"
                  >
                    {message.parts.map((part) => (part.type === "text" ? part.text : "")).join("")}
                  </p>
                }
              >
                <div class="space-y-3">
                  <For each={message.parts}>
                    {(part) => (
                      <Show
                        when={isToolPart(part) && part}
                        fallback={
                          <Show when={part.type === "text" && part.text}>
                            {(text) => (
                              <p class="leading-relaxed whitespace-pre-wrap" dir="auto">
                                {text()}
                              </p>
                            )}
                          </Show>
                        }
                      >
                        {(toolPart) => <ToolResult part={toolPart()} />}
                      </Show>
                    )}
                  </For>
                </div>
              </Show>
            </li>
          )}
        </For>
      </ol>

      <Show when={chat().status === "submitted"}>
        <p role="status" class="mt-6 text-sm text-ink-soft">
          Thinking
        </p>
      </Show>
      <Show when={chat().error}>
        {(error) => (
          <div class="mt-6">
            <ErrorNotice title="No answer" message={chatErrorMessage(error())} />
          </div>
        )}
      </Show>

      <div
        ref={(element) => {
          bottom = element;
        }}
        class="h-4"
      />

      <form
        class="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] mt-4 flex items-end gap-2 rounded-panel border border-rule-strong bg-paper-card p-2 shadow-raised lg:bottom-6"
        onSubmit={(event) => {
          event.preventDefault();
          send(draft());
        }}
      >
        <label for="chat-input" class="sr-only">
          Your question
        </label>
        <textarea
          id="chat-input"
          rows="1"
          maxlength="1000"
          class="max-h-40 min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 outline-none"
          placeholder="Ask about your transactions"
          value={draft()}
          onInput={(event) => setDraft(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              send(draft());
            }
          }}
        />
        <Show
          when={busy()}
          fallback={
            <button
              type="submit"
              class="btn-primary btn-icon"
              aria-label="Send"
              disabled={!draft().trim()}
            >
              <Icon icon={ArrowUp} />
            </button>
          }
        >
          <button
            type="button"
            class="btn-quiet btn-icon"
            aria-label="Stop"
            onClick={() => void chat().stop()}
          >
            <Icon icon={Square} />
          </button>
        </Show>
      </form>
    </div>
  );
}
