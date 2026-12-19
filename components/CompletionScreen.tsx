"use client";

import { motion } from "framer-motion";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { PUZZLE_3 } from "@/data/puzzles";

interface CompletionScreenProps {
  onReadLetter: () => void;
  onReviewPieces: () => void;
}

export function CompletionScreen({
  onReadLetter,
  onReviewPieces,
}: CompletionScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-xl rounded-[6px] border border-olive/35 bg-card px-5 py-9 text-center stationery-shadow sm:px-10 sm:py-14"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-olive/30 bg-sage-soft text-olive-dark">
        <Check className="h-5 w-5" aria-hidden="true" />
      </div>

      <p className="mt-5 inline-flex rounded-full border border-border-paper bg-paper px-4 py-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-olive-dark sm:text-xs">
        {PUZZLE_3.completedPhrase}
      </p>

      <h3 className="mt-5 font-serif text-2xl font-normal leading-snug text-ink sm:text-3xl">
        {PUZZLE_3.completionHeadline}
      </h3>

      <p className="mt-3 font-serif text-lg italic text-ink-soft">
        {PUZZLE_3.completionSubtext}
      </p>

      <div className="mx-auto my-7 h-px w-16 bg-border-strong" />

      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={onReadLetter}
          className="inline-flex min-h-12 w-full max-w-[260px] items-center justify-center gap-2.5 rounded-full bg-olive px-8 py-3 text-sm font-medium tracking-[0.02em] text-card shadow-sm transition-all hover:bg-olive-dark active:scale-[0.98] sm:w-auto"
        >
          <span>{PUZZLE_3.readLetterButtonLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onReviewPieces}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-ink-muted transition-colors hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Review assembled pieces</span>
        </button>
      </div>
    </motion.div>
  );
}
