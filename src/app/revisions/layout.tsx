import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Revisions",
  description: "Problems and topics due for revision.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
