import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Analytics",
  description: "Review your preparation trends and progress over time.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
