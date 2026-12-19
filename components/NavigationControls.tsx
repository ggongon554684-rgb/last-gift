"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";

interface NavigationControlsProps {
  onPrevious?: () => void;
  previousLabel?: string;
  onSkip?: () => void;
  skipLabel?: string;
  onContinue?: () => void;
  continueLabel?: string;
  continuePrimary?: boolean;
  showContinue?: boolean;
  showSkip?: boolean;
}

export function NavigationControls({
  onPrevious,
  previousLabel = "Previous",
  onSkip,
  skipLabel = "Skip puzzle",
  onContinue,
  continueLabel = "Continue",
  continuePrimary = false,
  showContinue = true,
  showSkip = false,
}: NavigationControlsProps) {
  return (
    <div className="mt-8 flex flex-col gap-3 border-t border-border-paper pt-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start sm:gap-3">
        {onPrevious ? (
          <button
            type="button"
            onClick={onPrevious}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-paper bg-card/80 px-4 py-2 text-sm text-ink-soft transition-all hover:border-border-strong hover:text-ink active:scale-[0.98]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{previousLabel}</span>
          </button>
        ) : (
          <span />
        )}

        {showSkip && onSkip ? (
          <button
            type="button"
            onClick={onSkip}
            className="inline-flex min-h-11 items-center rounded-full px-3 py-2 text-sm text-ink-muted underline decoration-border-strong underline-offset-4 transition-colors hover:text-ink active:scale-[0.98]"
          >
            {skipLabel}
          </button>
        ) : null}
      </div>

      {showContinue && onContinue ? (
        <button
          type="button"
          onClick={onContinue}
          className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium transition-all active:scale-[0.985] sm:min-h-11 sm:w-auto ${
            continuePrimary
              ? "bg-olive text-card shadow-sm hover:bg-olive-dark"
              : "border border-border-strong bg-card text-ink hover:bg-linen"
          }`}
        >
          <span>{continueLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
