import type { transactionTypes } from "@attijari-flare/api/enums";
import { Sparkles, UserRound, Waypoints } from "lucide";

import { ENV } from "~/env.public";

export const SERVER_URL = ENV.VITE_SERVER_URL.replace(/\/$/, "");
export const PAGE_SIZE = 50;

export type TransactionType = (typeof transactionTypes)[number];

export type TransactionRowData = {
  id: string;
  statementId: string;
  statementFileName: string;
  bookingDate: string;
  descriptionRaw: string;
  amount: number;
  type: string;
  categoryId: string | null;
  categoryColor: string | null;
  categorySource: string | null;
  confidence: number | null;
  merchantId: string | null;
  merchantName: string | null;
  allocationParts: number;
};

export const sourceMeta: Record<string, { label: string; class: string; icon: typeof Sparkles }> = {
  user: { label: "You", class: "border-mint/25 bg-mint-tint text-mint", icon: UserRound },
  vector: {
    label: "Similar merchant",
    class: "border-rule bg-paper-sunken text-ink-soft",
    icon: Waypoints,
  },
  llm: { label: "AI", class: "border-rule-strong bg-paper-raised text-ink", icon: Sparkles },
};

export function typeLabel(value: string) {
  const text = value.replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}
