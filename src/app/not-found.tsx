import React from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Flame, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <Card padding="lg" className="max-w-md w-full text-center space-y-6">
        <div className="w-14 h-14 rounded-card bg-accent-muted border border-border text-accent-hover flex items-center justify-center mx-auto">
          <Flame className="w-7 h-7" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <span className="text-xs tabular-nums uppercase text-accent-hover">404 Error</span>
          <h1 className="text-2xl font-bold text-heading">Page or Resource Not Found</h1>
          <p className="text-sm text-body leading-relaxed">
            The DSA pattern, technology guide, interview question, or project you requested could not be located in PrepForge.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <Button href="/">
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Return to Home</span>
          </Button>
          <Button href="/dsa-patterns" variant="secondary">
            Browse Patterns
          </Button>
        </div>
      </Card>
    </div>
  );
}
