import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Planner",
  description: "Build a study plan around your target role and interview date.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
