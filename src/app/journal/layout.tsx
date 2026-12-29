import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import "./journal.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], display: "swap" });

// Private: noindex here + X-Robots-Tag header in next.config.ts. Deliberately NOT
// disallowed in robots.txt — that would stop crawlers from ever seeing the noindex.
export const metadata: Metadata = {
  title: { absolute: "Jurnal" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

export default function JournalLayout({ children }: LayoutProps<"/journal">) {
  return <div className={`journal ${nunito.variable} min-h-dvh`}>{children}</div>;
}
