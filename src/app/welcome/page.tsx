import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowRight } from "lucide-react";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session-token";
import { INTRO_DONE_HREF } from "@/lib/intro";

export const metadata: Metadata = {
  title: "Welcome",
  // "/" stays the indexed canonical page; the intro is not for search results.
  robots: { index: false, follow: true }
};

export default async function WelcomePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;
  const ctaHref = session ? "/dashboard" : INTRO_DONE_HREF;

  return (
    <section
      aria-labelledby="welcome-title"
      className="relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden bg-canvas px-6 py-16 text-center"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="pf-drift absolute -left-24 top-[12%] h-80 w-80 rounded-full border border-accent opacity-[0.12]" />
        <div className="pf-drift pf-drift-slow absolute -right-32 bottom-[8%] h-[28rem] w-[28rem] rounded-full border border-accent opacity-[0.1]" />
        <div className="pf-drift absolute bottom-[30%] left-[18%] h-40 w-40 rounded-full bg-accent opacity-[0.05]" />
      </div>

      <div className="flex max-w-3xl flex-col items-center gap-8">
        <p className="pf-rise pf-delay-1 tabular-nums text-xs tracking-[0.35em] text-body sm:text-sm">
          LEARN · PRACTICE · BUILD
        </p>

        <h1
          id="welcome-title"
          className="pf-rise pf-delay-2 text-5xl font-bold tracking-tight text-heading sm:text-7xl md:text-8xl"
        >
          PREPFORGE
        </h1>

        <p className="pf-rise pf-delay-3 text-base font-semibold tracking-[0.2em] text-accent-hover sm:text-lg">
          BUILD SKILLS. CRACK INTERVIEWS.
        </p>

        <figure className="pf-rise pf-delay-4 max-w-xl">
          <blockquote className="text-lg italic text-body">
            Small, steady practice beats rare, heroic effort.
          </blockquote>
          <figcaption className="mt-2 text-xs tracking-wide text-body">The PrepForge approach</figcaption>
        </figure>

        <div className="pf-rise pf-delay-5 flex flex-col items-center gap-5">
          <p className="text-base text-heading">Your preparation starts here.</p>
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-8 py-4 text-lg font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-heading"
          >
            Start Preparing
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
          {session ? null : (
            <Link href="/login" className="text-sm text-body underline underline-offset-4 hover:text-heading">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
