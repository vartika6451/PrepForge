import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Onboarding",
  description: "Set your target role and preparation goals.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
