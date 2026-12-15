import type { ChatUIMessage } from "@attijari-flare/api/modules/chat/chat.agent";
import { AbstractChat, type ChatState, type ChatStatus, WebSocketChatTransport } from "ai";
import { createSignal } from "solid-js";

import { ENV } from "~/env.public";

// AbstractChat reads state right after writing it and mutates the streaming message in place,
// so state lives in plain fields, a version signal wakes Solid, and writes clone messages.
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

const HISTORY_SENT = 10;

export class Chat extends AbstractChat<ChatUIMessage> {
  #transport: WebSocketChatTransport<ChatUIMessage>;

  constructor(messages: ChatUIMessage[] = []) {
    const transport = new WebSocketChatTransport<ChatUIMessage>({
      url: `${ENV.VITE_SERVER_URL.replace(/\/$/, "")}/api/chat`,
      prepareSendMessagesRequest: ({ messages }) => ({
        messages: messages.slice(-HISTORY_SENT).map((message) => ({
          ...message,
          parts: message.parts.filter((part) => part.type === "text"),
        })),
        body: {},
        headers: {},
      }),
    });
    super({ state: new SolidChatState(messages), transport });
    this.#transport = transport;
  }

  close() {
    this.#transport.close();
  }
}

/** Errors the server sends are written for people; the transport's own are not. */
export function chatErrorMessage(error: Error): string {
  if (error.message && !error.message.startsWith("WebSocket chat")) return error.message;
  return "The assistant could not answer. Try again in a moment.";
}
