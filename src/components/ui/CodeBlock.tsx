"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
}

export function CodeBlock({ code, language = "typescript", title }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="my-4 rounded-xl border border-border bg-code overflow-hidden shadow-card">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border/60 bg-[#242321] text-xs text-code-text">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-border/40" />
            <div className="w-2.5 h-2.5 rounded-full bg-border/40" />
            <div className="w-2.5 h-2.5 rounded-full bg-border/40" />
          </div>
          {title && <span className="font-mono text-code-text font-medium ml-2">{title}</span>}
          {!title && <span className="font-mono text-code-text/80">{language}</span>}
        </div>
        <button
          onClick={handleCopy}
          type="button"
          aria-label="Copy code snippet"
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-code-text hover:bg-[#3D3B38] transition cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-accent-muted" />
              <span className="text-accent-muted">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-code-text/70" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="p-4 overflow-x-auto text-sm font-mono text-code-text leading-relaxed">
        <pre>{code}</pre>
      </div>
    </div>
  );
}
