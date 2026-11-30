import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Preparation Calendar",
  description: "Plan and track your daily interview preparation.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
