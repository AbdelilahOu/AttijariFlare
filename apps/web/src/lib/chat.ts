import type { ChatUIMessage } from "@attijari-flare/api/chat/agent";
import { AbstractChat, type ChatState, type ChatStatus, DefaultChatTransport } from "ai";
import { createSignal } from "solid-js";

import { ENV } from "~/env.public";

// AbstractChat reads its state right after writing it, so the state lives in plain fields
// and a version signal tells Solid when to re-read. It mutates the streaming message in place,
// so messages are cloned on write to give Solid a new reference.
class SolidChatState implements ChatState<ChatUIMessage> {
  #version = createSignal(0);
  #messages: ChatUIMessage[];
  #status: ChatStatus = "ready";
  #error: Error | undefined;

  constructor(messages: ChatUIMessage[]) {
    this.#messages = messages;
  }

  #changed() {
    this.#version[1]((version) => version + 1);
  }

  get messages() {
    this.#version[0]();
    return this.#messages;
  }
  set messages(messages: ChatUIMessage[]) {
    this.#messages = messages;
    this.#changed();
  }
  get status() {
    this.#version[0]();
    return this.#status;
  }
  set status(status: ChatStatus) {
    this.#status = status;
    this.#changed();
  }
  get error() {
    this.#version[0]();
    return this.#error;
  }
  set error(error: Error | undefined) {
    this.#error = error;
    this.#changed();
  }

  pushMessage = (message: ChatUIMessage) => {
    this.messages = [...this.#messages, this.snapshot(message)];
  };
  popMessage = () => {
    this.messages = this.#messages.slice(0, -1);
  };
  replaceMessage = (index: number, message: ChatUIMessage) => {
    this.messages = this.#messages.map((existing, at) =>
      at === index ? this.snapshot(message) : existing,
    );
  };
  snapshot = <T>(thing: T): T => structuredClone(thing);
}

export class Chat extends AbstractChat<ChatUIMessage> {
  constructor(messages: ChatUIMessage[]) {
    super({
      state: new SolidChatState(messages),
      transport: new DefaultChatTransport({
        api: `${ENV.VITE_SERVER_URL.replace(/\/$/, "")}/api/chat`,
        credentials: "include",
        // The server keeps the history; it only needs the new message.
        prepareSendMessagesRequest: ({ messages }) => {
          const last = messages[messages.length - 1];
          const text =
            last?.parts.map((part) => (part.type === "text" ? part.text : "")).join("") ?? "";
          return { body: { text } };
        },
      }),
    });
  }
}

/** The server answers errors as `{ message }` JSON; the transport passes the raw body on. */
export function chatErrorMessage(error: Error): string {
  try {
    const body = JSON.parse(error.message) as { message?: unknown };
    if (typeof body.message === "string") return body.message;
  } catch {
    // Not JSON: a network or stream error.
  }
  return "The assistant could not answer. Try again in a moment.";
}
