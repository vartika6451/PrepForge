import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Core CS & SQL",
  description: "Operating systems, DBMS, networking and SQL practice questions for technical interviews.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
