"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { LETTER_CONFIG } from "@/data/letter";

interface EnvelopeProps {
  onOpenComplete: () => void;
  onSkipToLetter: () => void;
}

export function Envelope({ onOpenComplete, onSkipToLetter }: EnvelopeProps) {
  const [isOpening, setIsOpening] = useState(false);
  const timerRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    const delay = prefersReducedMotion ? 160 : 1250;
    timerRef.current = window.setTimeout(() => {
      onOpenComplete();
    }, delay);
  };

  return (
    <section
      aria-labelledby="opening-title"
      className="mx-auto flex min-h-[calc(100dvh-4.5rem)] max-w-2xl flex-col items-center justify-center px-4 py-6 text-center sm:min-h-[calc(100dvh-5.5rem)] sm:px-6 sm:py-14"
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-ink-muted">
          {LETTER_CONFIG.eyebrow}
        </p>

        <h1
          id="opening-title"
          className="mt-3 font-serif text-[1.95rem] font-normal leading-[1.16] tracking-[-0.015em] text-ink sm:mt-4 sm:text-[3.1rem]"
        >
          {LETTER_CONFIG.title}
        </h1>

        <p className="mx-auto mt-3 max-w-md text-[14.5px] leading-relaxed text-ink-soft sm:mt-4 sm:text-base">
          {LETTER_CONFIG.subtitle}
        </p>
      </motion.div>

      {/* Tactile stacked paper cards + illustrated envelope */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        className="relative mt-8 w-full max-w-[330px] sm:mt-14 sm:max-w-[420px]"
      >
        {/* Handwritten margin annotation */}
        <motion.span
          aria-hidden="true"
          initial={{ opacity: 0, rotate: -6 }}
          animate={{ opacity: isOpening ? 0 : 0.88, rotate: -6 }}
          transition={{ duration: 0.45, delay: 0.35 }}
          className="font-hand pointer-events-none absolute -top-7 right-1 z-20 select-none text-base text-ink-muted sm:-right-8 sm:-top-7 sm:text-xl"
        >
          {LETTER_CONFIG.annotation}
        </motion.span>

        {/* Background stacked sheets */}
        <div
          aria-hidden="true"
          className="absolute inset-x-4 -bottom-2 top-3 -rotate-2 rounded-[4px] border border-border-paper bg-card/75 shadow-sm"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-2 -bottom-1 top-2 rotate-[1.4deg] rounded-[4px] border border-border-paper bg-linen/90 shadow-sm"
        />

        {/* Envelope shell */}
        <div
          onClick={handleOpen}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              handleOpen();
            }
          }}
          aria-label="Open the illustrated envelope"
          className="no-callout group relative aspect-[16/10.5] w-full rounded-[4px] border border-border-strong/70 bg-envelope stationery-shadow transition-transform duration-500 ease-out hover:-translate-y-0.5 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive"
          style={{ perspective: "1000px" }}
        >
          {/* Inside dark kraft backing */}
          <div
            aria-hidden="true"
            className="absolute inset-0 overflow-hidden rounded-[3px] bg-[#DFD3BA]"
          >
            {/* Subtle interior paper grain lines */}
            <div className="h-full w-full opacity-25 [background-image:repeating-linear-gradient(45deg,transparent,transparent_12px,rgba(124,120,107,0.18)_12px,rgba(124,120,107,0.18)_13px)]" />
          </div>

          {/* Rising inner note card */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={
              isOpening
                ? prefersReducedMotion
                  ? { opacity: 1, y: -18 }
                  : { y: "-52%", opacity: 1 }
                : { y: "0%", opacity: 1 }
            }
            transition={{
              duration: 0.72,
              delay: isOpening && !prefersReducedMotion ? 0.34 : 0,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute inset-x-4 bottom-2 top-3 z-10 flex flex-col items-start justify-start rounded-[3px] border border-border-paper bg-card p-5 text-left shadow-sm sm:inset-x-6 sm:p-6"
          >
            <span className="text-[10px] uppercase tracking-[0.22em] text-ink-muted">
              Note · I
            </span>
            <p className="mt-2 font-serif text-base italic text-ink-soft sm:text-lg">
              First, a few words to put together...
            </p>
            <div className="mt-4 w-full space-y-2 opacity-60">
              <div className="h-px w-full bg-border-paper" />
              <div className="h-px w-4/5 bg-border-paper" />
              <div className="h-px w-3/5 bg-border-paper" />
            </div>
          </motion.div>

          {/* Front lower triangular folds (SVG) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 420 276"
            className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-[3px]"
            preserveAspectRatio="none"
          >
            {/* Left fold */}
            <polygon
              points="0,0 218,148 0,276"
              fill="#EFE7D8"
              stroke="#D5C8B0"
              strokeWidth="1"
            />
            {/* Right fold */}
            <polygon
              points="420,0 202,148 420,276"
              fill="#EAE0CC"
              stroke="#D5C8B0"
              strokeWidth="1"
            />
            {/* Bottom fold */}
            <polygon
              points="0,276 210,132 420,276"
              fill="#F6F0E4"
              stroke="#D5C8B0"
              strokeWidth="1.2"
            />
          </svg>

          {/* Postage stamp (minimal geometric archival detail) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 top-3.5 z-40 flex h-12 w-10 flex-col items-center justify-between rounded-[2px] border border-dashed border-border-strong bg-card/90 p-1.5 opacity-85 transition-opacity duration-300"
            style={{ opacity: isOpening ? 0 : 0.9 }}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-olive" fill="none">
              <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="1.2" />
              <path d="M5 12h14M12 5v14" stroke="currentColor" strokeWidth="0.9" opacity="0.6" />
            </svg>
            <span className="text-[7px] uppercase tracking-[0.14em] text-ink-muted">
              POST
            </span>
          </div>

          {/* Animated top flap */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={
              isOpening
                ? { rotateX: -175 }
                : { rotateX: 0 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.1 : 0.62,
              ease: [0.4, 0, 0.2, 1],
            }}
            style={{
              transformOrigin: "top center",
              transformStyle: "preserve-3d",
              zIndex: isOpening ? 5 : 30,
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[56%]"
          >
            <svg
              viewBox="0 0 420 156"
              className="h-full w-full drop-shadow-[0_2px_4px_rgba(43,42,36,0.08)]"
              preserveAspectRatio="none"
            >
              <polygon
                points="0,0 420,0 210,152"
                fill="#E8DEC9"
                stroke="#CBBCA2"
                strokeWidth="1.2"
              />
              {/* Fine inner decorative rule */}
              <polyline
                points="24,10 210,136 396,10"
                fill="none"
                stroke="#CFC1A8"
                strokeWidth="0.9"
                strokeDasharray="3 3"
              />
            </svg>
          </motion.div>

          {/* Clay embossed circular seal with minimalist pen-nib mark (no heart) */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={
              isOpening
                ? { scale: 0.85, opacity: 0, y: -12 }
                : { scale: 1, opacity: 1, y: 0 }
            }
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="pointer-events-none absolute left-1/2 top-[53%] z-40 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#8A6A50]/60 bg-clay text-card shadow-[0_3px_10px_rgba(43,42,36,0.22)] transition-transform duration-300 group-hover:scale-105"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-card/35">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 text-card/95"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 19l7-7 3 3-7 7-3-3z" />
                <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                <path d="M2 2l7.586 7.586" />
                <circle cx="11" cy="11" r="1.2" />
              </svg>
            </span>
          </motion.div>
        </div>
      </motion.div>

      {/* Primary button + quiet direct reading option */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="mt-8 flex w-full flex-col items-center gap-3 sm:mt-12 sm:gap-4"
      >
        <motion.button
          type="button"
          onClick={handleOpen}
          disabled={isOpening}
          whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
          className="inline-flex min-h-12 w-full max-w-[280px] items-center justify-center gap-2.5 rounded-full bg-olive px-8 py-3 text-sm font-medium tracking-[0.02em] text-card shadow-[0_6px_18px_-8px_rgba(73,82,61,0.55)] transition-all hover:bg-olive-dark active:scale-[0.98] disabled:opacity-70 sm:w-auto"
        >
          <span>{isOpening ? "Opening..." : LETTER_CONFIG.openButtonLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </motion.button>

        <button
          type="button"
          onClick={onSkipToLetter}
          className="min-h-11 px-4 text-xs tracking-[0.04em] text-ink-muted underline decoration-border-strong underline-offset-4 transition-colors hover:text-ink"
        >
          {LETTER_CONFIG.skipIntroLabel}
        </button>
      </motion.div>
    </section>
  );
}
