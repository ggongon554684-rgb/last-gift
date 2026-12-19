"use client";

import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, BookOpen, Sparkles } from "lucide-react";
import { LETTER_CONFIG, type LetterBlock } from "@/data/letter";

interface FinalLetterProps {
  onRevisitPuzzles: () => void;
  onReturnToCover: () => void;
}

function renderHighlightedText(text: string, highlight?: string): ReactNode {
  if (!highlight) {
    return text;
  }

  const index = text.indexOf(highlight);
  if (index === -1) {
    return text;
  }

  const before = text.slice(0, index);
  const match = text.slice(index, index + highlight.length);
  const after = text.slice(index + highlight.length);

  return (
    <>
      {before}
      <mark className="rounded-[2px] bg-linen/90 px-1 py-0.5 text-ink">
        {match}
      </mark>
      {after}
    </>
  );
}

function MainLetterBlockContent({ block }: { block: LetterBlock }) {
  switch (block.kind) {
    case "greeting":
      return (
        <p className="font-sans text-[15px] font-semibold leading-relaxed tracking-[0.03em] text-ink sm:text-[16.5px]">
          {block.text}
        </p>
      );

    case "aside":
      return (
        <div className="my-1 rounded-[5px] border border-dashed border-border-strong/80 border-l-2 border-l-clay bg-linen/60 px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="mt-0.5 shrink-0 select-none font-mono text-xs font-medium text-clay"
            >
              {"//"}
            </span>
            <p className="font-sans text-[14.5px] leading-[1.7] text-ink-soft sm:text-[15.5px]">
              {block.text}
            </p>
          </div>
        </div>
      );

    case "transition":
      return (
        <p className="font-serif text-[17px] italic text-ink-muted sm:text-[18px]">
          {block.text}
        </p>
      );

    case "closing":
      return (
        <p className="pt-1 font-serif text-[18px] font-medium leading-[1.8] text-ink sm:text-[19.5px]">
          {block.text}
        </p>
      );

    case "body":
    default:
      return (
        <p className="font-serif text-[17.5px] leading-[1.85] text-ink sm:text-[19px] sm:leading-[1.9]">
          {renderHighlightedText(block.text, block.highlight)}
        </p>
      );
  }
}

export function FinalLetter({
  onRevisitPuzzles,
  onReturnToCover,
}: FinalLetterProps) {
  const prefersReducedMotion = useReducedMotion();
  const [disableAnimations, setDisableAnimations] = useState(false);
  const staticMode = disableAnimations || Boolean(prefersReducedMotion);

  const { mainBlocks, postscript } = LETTER_CONFIG;

  return (
    <section
      aria-labelledby="final-letter-title"
      className="mx-auto max-w-[720px] px-3.5 py-6 sm:px-6 sm:py-14"
    >
      {/* Subtle top action bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-muted">
          The Letter
        </span>

        {!prefersReducedMotion ? (
          <button
            type="button"
            onClick={() => setDisableAnimations((prev) => !prev)}
            aria-pressed={disableAnimations}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border-paper bg-card/85 px-3.5 py-1.5 text-xs text-ink-soft transition-all hover:border-border-strong hover:text-ink active:scale-[0.98]"
          >
            {disableAnimations ? (
              <>
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Animated reveal</span>
              </>
            ) : (
              <>
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Read without animations</span>
              </>
            )}
          </button>
        ) : null}
      </div>

      {/* SECTION A — Archival stationery main letter */}
      <motion.article
        initial={staticMode ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          staticMode
            ? { duration: 0 }
            : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
        }
        className="relative rounded-[4px] border border-border-paper bg-card px-5 py-8 stationery-shadow sm:px-14 sm:py-16"
      >
        {/* Inner archival hairline frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-[2px] border border-border-paper/65 sm:inset-3.5"
        />

        <header className="relative mb-9 border-b border-border-paper/85 pb-7 text-center sm:mb-11">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-ink-muted">
            {LETTER_CONFIG.eyebrow}
          </p>
          <h2
            id="final-letter-title"
            className="mt-3 font-serif text-[1.95rem] font-normal leading-tight text-ink sm:text-[2.45rem]"
          >
            {LETTER_CONFIG.title}
          </h2>
        </header>

        {/* Main letter body */}
        <div className="relative mx-auto max-w-[600px] space-y-6">
          {mainBlocks.map((block, index) => {
            if (staticMode) {
              return (
                <div key={block.id}>
                  <MainLetterBlockContent block={block} />
                </div>
              );
            }

            return (
              <motion.div
                key={block.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: Math.min(0.08 + index * 0.055, 0.6),
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <MainLetterBlockContent block={block} />
              </motion.div>
            );
          })}
        </div>
      </motion.article>

      {/* Delicate connector between Main Letter and BTW Postscript */}
      <div
        aria-hidden="true"
        className="my-6 flex items-center justify-center gap-3 px-6"
      >
        <span className="h-px flex-1 border-t border-dashed border-border-strong/75" />
        <span className="h-2 w-2 rounded-full bg-clay/65" />
        <span className="h-px flex-1 border-t border-dashed border-border-strong/75" />
      </div>

      {/* SECTION B — Playful BTW / Postscript note */}
      <motion.aside
        aria-labelledby="postscript-heading"
        initial={staticMode ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          staticMode
            ? { duration: 0 }
            : { duration: 0.55, delay: 0.25, ease: [0.22, 1, 0.36, 1] }
        }
        className="relative rounded-[6px] border border-dashed border-border-strong bg-linen/75 px-5 py-7 stationery-shadow sm:px-10 sm:py-9"
      >
        {/* Subtle masking-tape detail centered along top edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 -rotate-1 rounded-[2px] border border-border-paper/80 bg-[#FBF7EE]/75 shadow-[0_1px_3px_rgba(43,42,36,0.08)]"
        />

        <div className="mx-auto max-w-[580px]">
          <h3
            id="postscript-heading"
            className="font-hand text-[2rem] leading-tight text-ink sm:text-[2.35rem]"
          >
            {postscript.heading}
          </h3>

          <div className="mt-4 space-y-4">
            {postscript.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="font-sans text-[15.5px] leading-[1.8] text-ink sm:text-[16.5px]"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <div className="mt-6 border-t border-dashed border-border-strong/75 pt-5">
            <p className="rounded-[5px] border border-olive/30 bg-card/90 px-4 py-3.5 font-sans text-[15px] font-semibold leading-relaxed tracking-[0.015em] text-ink sm:px-5 sm:text-[16px]">
              {postscript.closingQuestion}
            </p>
          </div>
        </div>
      </motion.aside>

      {/* Quiet navigation back (no reply form, no tracking, no pressure) */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-5">
        <button
          type="button"
          onClick={onRevisitPuzzles}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-paper bg-card/85 px-4 py-2 text-xs font-medium tracking-[0.04em] text-ink-soft transition-all hover:border-border-strong hover:text-ink active:scale-[0.98]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Revisit puzzles</span>
        </button>

        <button
          type="button"
          onClick={onReturnToCover}
          className="inline-flex min-h-11 items-center px-3 py-2 text-xs tracking-[0.04em] text-ink-muted underline decoration-border-strong underline-offset-4 transition-colors hover:text-ink"
        >
          Return to cover
        </button>
      </div>
    </section>
  );
}
