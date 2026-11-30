import type { ChatUIMessage } from "@attijari-flare/api/chat/agent";
import { useQuery } from "@tanstack/solid-query";
import { ArrowUp, MessagesSquare, Square, SquarePen } from "lucide";
import { createEffect, createSignal, For, Show, untrack } from "solid-js";

import { isToolPart, ToolResult } from "~/components/chat-results";
import Icon from "~/components/icon";
import Seo from "~/components/seo";
import { ErrorNotice, PageLoader, RequireSession } from "~/components/ui";
import { Chat, chatErrorMessage } from "~/lib/chat";
import { client, orpc } from "~/utils/orpc";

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
        <ChatLoader />
      </RequireSession>
    </>
  );
}

function ChatLoader() {
  // Loaded once per visit: a refetch would replace the conversation mid-answer.
  const history = useQuery(() => ({
    ...orpc.chat.history.queryOptions(),
    gcTime: 0,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  }));
  return (
    <Show
      when={history.data}
      fallback={
        <Show when={history.isError} fallback={<PageLoader />}>
          <ErrorNotice title="Could not load the conversation" message={history.error?.message} />
        </Show>
      }
    >
      {(messages) => <ChatPage initial={messages()} />}
    </Show>
  );
}

function ChatPage(props: { initial: ChatUIMessage[] }) {
  const [chat, setChat] = createSignal(new Chat(untrack(() => props.initial)));
  const [draft, setDraft] = createSignal("");
  let bottom: HTMLDivElement | undefined;

  const busy = () => chat().status === "submitted" || chat().status === "streaming";

  const [clearing, setClearing] = createSignal(false);
  const clear = async () => {
    setClearing(true);
    try {
      await client.chat.clear();
      setChat(new Chat([]));
    } finally {
      setClearing(false);
    }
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
      <div class="mb-4 flex items-center justify-between gap-3">
        <h1 class="text-xl font-semibold">Ask about your money</h1>
        <Show when={chat().messages.length > 0}>
          <button
            type="button"
            class="btn-quiet"
            disabled={busy() || clearing()}
            onClick={() => void clear()}
          >
            <Icon icon={SquarePen} size={18} />
            New chat
          </button>
        </Show>
      </div>

      <Show when={chat().messages.length === 0}>
        <div class="rounded-panel border border-dashed border-rule-strong px-5 py-8">
          <span class="grid size-11 place-items-center rounded-full bg-action-tint text-action">
            <Icon icon={MessagesSquare} size={22} />
          </span>
          <p class="mt-3 font-medium">Ask a question about your statements</p>
          <p class="mt-1 text-sm text-ink-soft">
            Answers come from your own transactions. Amounts are added up by the app, not by the
            model.
          </p>
          <ul class="mt-4 flex flex-wrap gap-2">
            <For each={SUGGESTIONS}>
              {(suggestion) => (
                <li>
                  <button
                    type="button"
                    class="min-h-11 rounded-full border border-rule-strong px-4 text-left text-sm transition-colors hover:bg-paper-sunken"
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
        class="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] mt-4 flex items-end gap-2 rounded-panel border border-rule-strong bg-paper-raised p-2 shadow-sm lg:bottom-6"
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
