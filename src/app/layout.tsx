import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AuthProvider } from "@/context/AuthContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://prepforge.dev";
const SITE_TITLE = "PrepForge: Build Skills. Crack Interviews.";
const SITE_DESCRIPTION =
  "Learn DSA patterns, follow developer roadmaps, practise interview questions and build portfolio projects with a personal preparation calendar.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | PrepForge"
  },
  description: SITE_DESCRIPTION,
  applicationName: "PrepForge",
  keywords: [
    "DSA Patterns",
    "LeetCode preparation",
    "Technical Interview",
    "System Design",
    "Operating Systems",
    "DBMS",
    "Preparation Calendar",
    "Study Planner"
  ],
  authors: [{ name: "PrepForge" }],
  icons: { icon: "/favicon.ico" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "PrepForge",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-canvas text-heading selection:bg-accent/30 selection:text-heading">
        <AuthProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
