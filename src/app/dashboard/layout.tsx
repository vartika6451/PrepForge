import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your preparation progress, upcoming tasks and recommendations.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
