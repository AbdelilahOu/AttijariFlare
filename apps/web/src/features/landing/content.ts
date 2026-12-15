import type { IconNode } from "lucide";
import {
  FileCheck,
  FileText,
  Link2,
  Lock,
  MessagesSquare,
  ScanText,
  ServerCog,
  Smartphone,
  Sparkles,
  Split,
  Tags,
  Upload,
} from "lucide";

import { SITE_NAME, SITE_URL } from "~/lib/seo";
import { SIGNUPS_ENABLED } from "~/lib/signups";

// Landing copy lives in these constants so a French version can be added later without
// touching the markup.

export const DESCRIPTION =
  "Personal finance app for Morocco. Upload your Attijariwafa bank PDF statement, AI extracts every transaction in MAD, checks it against your balances, sorts it into categories and splits your cash withdrawals. Free.";

/** Made-up rows for the hero mockup. Never real statement data. */
export const EXAMPLE_LINES = [
  {
    date: "3 Oct",
    text: "PAIEMENT CARTE مخبزة الأمل",
    category: "Groceries",
    color: "#2f9e6b",
    amount: -48230,
  },
  {
    date: "5 Oct",
    text: "VIREMENT RECU SALAIRE",
    category: "Salary",
    color: "#3f5bd8",
    amount: 1250000,
  },
  {
    date: "9 Oct",
    text: "RETRAIT GAB AGENCE DEMO",
    category: "Cash, split 3 ways",
    color: "#c98a1b",
    amount: -100000,
  },
  {
    date: "12 Oct",
    text: "FACTURE TELEPHONE MOBILE",
    category: "Telecom",
    color: "#0d9488",
    amount: -19900,
  },
];

export const STEPS: { icon: IconNode; title: string; text: string }[] = [
  {
    icon: Smartphone,
    title: "Export the PDF",
    text: "In the Attijari mobile app, download your monthly account statement as a PDF.",
  },
  {
    icon: Upload,
    title: "Upload it",
    text: "Drop one or several statements. A file you already uploaded is recognized and skipped.",
  },
  {
    icon: ScanText,
    title: "AI reads every row",
    text: "Dates, labels, amounts and running balances are extracted, then checked against the opening and closing balance.",
  },
  {
    icon: Tags,
    title: "Review and split",
    text: "Fix the few categories the app was unsure about and split cash withdrawals into what the cash paid for.",
  },
];

export const FEATURES: { icon: IconNode; title: string; text: string }[] = [
  {
    icon: FileCheck,
    title: "Extraction checked against your balances",
    text: "The sum of every extracted row has to land on the statement's closing balance. If it does not, the statement is flagged for review instead of quietly giving you wrong totals.",
  },
  {
    icon: Sparkles,
    title: "Categories that learn from you",
    text: "Each merchant is matched against the ones you have already categorized. Correct one transaction and the app offers to apply it to the merchant's other rows, and remembers it next month.",
  },
  {
    icon: Split,
    title: "Cash withdrawals you can split",
    text: "A 1 000 MAD ATM withdrawal is rarely one thing. Split it into groceries, transport and the rest, with equal-split and fill-remainder shortcuts.",
  },
  {
    icon: MessagesSquare,
    title: "Ask in plain words",
    text: "Ask what you spent on food in October or which transfers were the biggest this year. The answer comes with the matching transactions, totals and category bars, all added up from your rows, never by the model.",
  },
  {
    icon: Link2,
    title: "Every row linked to its PDF",
    text: "Any transaction opens the original statement it came from, so checking a figure takes one tap.",
  },
];

export type ComparisonCell = { text: string; yes?: boolean; no?: boolean };

export const ALTERNATIVES = [
  { name: "YNAB", href: "https://www.ynab.com/" },
  { name: "Monarch", href: "https://www.monarch.com/" },
  { name: "A spreadsheet" },
];

/**
 * Comparison rows. Every claim about another product is taken from its official site
 * (sources are listed in the pull request); rows that could not be verified were left out.
 */
export const COMPARISON: { label: string; us: ComparisonCell; them: ComparisonCell[] }[] = [
  {
    label: "How transactions get in",
    us: { text: "You upload the monthly PDF statement" },
    them: [
      { text: "Direct import for select US, Canadian, UK and EU banks, or a CSV file" },
      { text: "Syncs with 13,000+ institutions through data providers" },
      { text: "You type them in" },
    ],
  },
  {
    label: "Needs a bank API connection",
    us: { text: "Not needed", yes: true },
    them: [
      { text: "For direct import (Plaid)" },
      { text: "Yes, for syncing" },
      { text: "No", no: true },
    ],
  },
  {
    label: "Built for Moroccan statements in MAD",
    us: { text: "Yes, Attijariwafa bank, French and Arabic labels", yes: true },
    them: [
      { text: "One currency per budget, which you choose" },
      { text: "Prices billed in USD; Morocco not listed" },
      { text: "If you build it" },
    ],
  },
  {
    label: "Split a transaction across categories",
    us: { text: "Yes, including cash withdrawals", yes: true },
    them: [{ text: "Yes", yes: true }, { text: "Yes", yes: true }, { text: "By hand" }],
  },
  {
    label: "Price",
    us: { text: "Free", yes: true },
    them: [
      { text: "$14.99 a month or $109 a year, 34-day trial" },
      { text: "$14.99 a month or $99.99 a year, 7-day trial" },
      { text: "Free" },
    ],
  },
];

export const PRIVACY: { icon: IconNode; title: string; text: string }[] = [
  {
    icon: Lock,
    title: "No bank login, ever",
    text: "There is nothing to connect. You never type your bank password or share credentials with the app.",
  },
  {
    icon: ServerCog,
    title: "Processed on Cloudflare",
    text: "Statements are read by Cloudflare Workers AI. Your PDFs and transactions are stored on Cloudflare (R2 and D1), and every query is scoped to your account.",
  },
  {
    icon: FileText,
    title: "Your statements stay yours",
    text: "Delete a statement and its PDF, transactions and splits go with it. Delete your account and everything goes, PDFs included.",
  },
];

export const FAQ: { question: string; answer: string }[] = [
  {
    question: "Which banks does it work with?",
    answer:
      "Attijariwafa bank today. The app reads the monthly PDF account statement, so it needs no bank API and no partnership with the bank.",
  },
  {
    question: "Is it free?",
    answer: SIGNUPS_ENABLED
      ? "Yes. Create an account and upload your statements at no cost."
      : "Yes, and it is open source. New sign-ups on this site are paused while we complete our declaration with the CNDP, Morocco's data protection authority. You can fork the project and self-host it for free on your own Cloudflare account.",
  },
  {
    question: "Is my data safe?",
    answer:
      "You never share your bank login. Statements are processed by Cloudflare Workers AI and stored on Cloudflare, only your account can see them, and you can delete any statement, or your whole account, at any time. The privacy page lists what is stored, where and for how long.",
  },
  {
    question: "What if the AI gets something wrong?",
    answer:
      "Every statement is checked against its opening and closing balance. When the totals do not match, the statement is marked Needs review. You can correct any category the app was unsure about on the Transactions page. Deleting a statement and uploading it again runs the extraction again.",
  },
  {
    question: "Does it work on my phone?",
    answer:
      "Yes. It is a web app built for phones first: export the PDF from the Attijari mobile app, then upload it from your phone's browser.",
  },
  {
    question: "Can I split a cash withdrawal?",
    answer:
      "Yes. Split any debit into parts with their own category and note. Reports count the parts instead of the withdrawal.",
  },
];

export function landingJsonLd() {
  return JSON.stringify([
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      description: DESCRIPTION,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires a modern web browser",
      inLanguage: "en",
      offers: { "@type": "Offer", price: "0", priceCurrency: "MAD" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    },
  ]).replaceAll("<", "\\u003c");
}
