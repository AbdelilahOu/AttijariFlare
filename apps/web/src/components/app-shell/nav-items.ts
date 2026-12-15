import type { IconNode } from "lucide";
import { FileText, MessagesSquare, ReceiptText, Split, Tags } from "lucide";

export type NavItem = { href: string; label: string; short: string; icon: IconNode };

export const NAV: NavItem[] = [
  { href: "/chat", label: "Chat", short: "Chat", icon: MessagesSquare },
  { href: "/upload", label: "Statements", short: "Statements", icon: FileText },
  { href: "/transactions", label: "Transactions", short: "Transactions", icon: ReceiptText },
  { href: "/withdrawals", label: "Split debits", short: "Splits", icon: Split },
  { href: "/categories", label: "Categories", short: "Categories", icon: Tags },
];

export const PUBLIC_PATHS = new Set(["/", "/login", "/privacy"]);
