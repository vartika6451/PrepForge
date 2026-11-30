import React from "react";
import Link from "next/link";
import { AlertCircle, Flame } from "lucide-react";
import { Card } from "@/components/ui/Card";

interface AuthCardProps {
  title: string;
  subtitle: string;
  /** Error message shown above the content, announced to assistive tech. */
  error?: string | null;
  children: React.ReactNode;
  /** Content rendered below the card (security note and similar). */
  footer?: React.ReactNode;
}

/** Centered brand header and card shared by the login, signup and password pages. */
export function AuthCard({ title, subtitle, error, children, footer }: AuthCardProps) {
  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-8">
        <Link href="/" className="inline-flex items-center gap-2 mb-4">
          <span className="w-10 h-10 rounded-control bg-accent flex items-center justify-center text-accent-text shadow-sm">
            <Flame className="w-6 h-6" aria-hidden="true" />
          </span>
          <span className="text-2xl font-bold tracking-tight text-heading">
            Prep<span className="text-accent-hover">Forge</span>
          </span>
        </Link>
        <h1 className="text-2xl font-bold text-heading tracking-tight">{title}</h1>
        <p className="text-sm text-body mt-1">{subtitle}</p>
      </div>

      <Card padding="lg">
        {error && (
          <div
            role="alert"
            className="mb-6 p-3.5 rounded-control bg-surface-secondary border border-status-danger/40 text-xs text-status-danger flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
        {children}
      </Card>

      {footer}
    </div>
  );
}
