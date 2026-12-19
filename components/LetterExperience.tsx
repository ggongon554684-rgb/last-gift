"use client";

import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { BookOpen } from "lucide-react";
import { STAGE_META, type StageMeta } from "@/data/letter";
import { PUZZLE_1 } from "@/data/puzzles";
import { Envelope } from "@/components/Envelope";
import { ProgressIndicator } from "@/components/ProgressIndicator";
import { AmbientAudioToggle } from "@/components/AmbientAudioToggle";
import { WordPuzzle } from "@/components/WordPuzzle";
import { GreetingMatchPuzzle } from "@/components/GreetingMatchPuzzle";
import { LetterSequencePuzzle } from "@/components/LetterSequencePuzzle";
import { FinalLetter } from "@/components/FinalLetter";
import { NavigationControls } from "@/components/NavigationControls";

type StageId = StageMeta["id"];

export function LetterExperience() {
  const [currentStage, setCurrentStage] = useState<StageId>(1);
  const [maxReachedStage, setMaxReachedStage] = useState<StageId>(1);
  const [puzzle1Solved, setPuzzle1Solved] = useState(false);
  const [puzzle2Solved, setPuzzle2Solved] = useState(false);
  const [puzzle3Solved, setPuzzle3Solved] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const completedStages: number[] = [
    ...(puzzle1Solved ? [2] : []),
    ...(puzzle2Solved ? [3] : []),
    ...(puzzle3Solved ? [4] : []),
  ];

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goToStage = (stage: StageId) => {
    setCurrentStage(stage);
    setMaxReachedStage((prev) => (stage > prev ? stage : prev));
    const meta = STAGE_META.find((item) => item.id === stage);
    if (meta) {
      setAnnouncement(`${meta.label}`);
    }
    scrollToTop();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-paper text-ink">
        {/* Screen reader stage change announcements */}
        <div role="status" aria-live="polite" className="sr-only">
          {announcement}
        </div>

        {/* Discreet persistent header */}
        <header className="safe-top safe-x sticky top-0 z-40 border-b border-border-paper/80 bg-paper/92 backdrop-blur-sm">
          <div className="mx-auto flex min-h-14 max-w-4xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-3 sm:px-6">
            <ProgressIndicator
              currentStage={currentStage}
              maxReachedStage={maxReachedStage}
              completedStages={completedStages}
              onSelectStage={goToStage}
            />

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {currentStage < 5 ? (
                <button
                  type="button"
                  onClick={() => goToStage(5)}
                  aria-label="Read the full letter"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border-paper bg-card/90 px-3 text-xs font-medium tracking-[0.02em] text-ink-soft transition-all hover:border-olive hover:text-olive-dark active:scale-[0.98] sm:px-3.5"
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden">Letter</span>
                  <span className="hidden sm:inline">Read the letter</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => goToStage(2)}
                  aria-label="Back to puzzles"
                  className="inline-flex min-h-10 items-center rounded-full border border-border-paper bg-card/90 px-3 text-xs font-medium text-ink-soft transition-all hover:border-border-strong hover:text-ink active:scale-[0.98] sm:px-3.5"
                >
                  <span className="sm:hidden">Puzzles</span>
                  <span className="hidden sm:inline">Back to puzzles</span>
                </button>
              )}

              <AmbientAudioToggle />
            </div>
          </div>
        </header>

        {/* Main interactive journey: Opening -> Puzzle 1 -> Puzzle 2 -> Puzzle 3 -> Letter */}
        <main className="safe-x safe-bottom sm:pb-20">
          <AnimatePresence mode="wait">
            {currentStage === 1 ? (
              <motion.div
                key="stage-1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <Envelope
                  onOpenComplete={() => goToStage(2)}
                  onSkipToLetter={() => goToStage(5)}
                />
              </motion.div>
            ) : null}

            {currentStage === 2 ? (
              <motion.section
                key="stage-2"
                aria-labelledby="puzzle1-title"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-12"
              >
                <header className="mb-7 text-center sm:mb-9">
                  <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-ink-muted">
                    {PUZZLE_1.eyebrow}
                  </p>
                  <h2
                    id="puzzle1-title"
                    className="mt-3 font-serif text-3xl font-normal leading-tight text-ink sm:text-4xl"
                  >
                    {PUZZLE_1.title}
                  </h2>
                  <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                    {PUZZLE_1.subtitle}
                  </p>
                </header>

                <div className="rounded-[6px] border border-border-paper bg-card/75 p-4 stationery-shadow sm:p-8">
                  <WordPuzzle
                    config={PUZZLE_1}
                    initialSolved={puzzle1Solved}
                    onSolved={() => setPuzzle1Solved(true)}
                    variant="stage"
                  />
                </div>

                <NavigationControls
                  onPrevious={() => goToStage(1)}
                  showSkip={!puzzle1Solved}
                  skipLabel="Skip puzzle"
                  onSkip={() => goToStage(3)}
                  showContinue={puzzle1Solved}
                  continuePrimary
                  continueLabel="Continue to Puzzle 02"
                  onContinue={() => goToStage(3)}
                />
              </motion.section>
            ) : null}

            {currentStage === 3 ? (
              <motion.div
                key="stage-3"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <GreetingMatchPuzzle
                  initialSolved={puzzle2Solved}
                  onSolved={() => setPuzzle2Solved(true)}
                  onPreviousStage={() => goToStage(2)}
                  onNextStage={() => goToStage(4)}
                />
              </motion.div>
            ) : null}

            {currentStage === 4 ? (
              <motion.div
                key="stage-4"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <LetterSequencePuzzle
                  initialSolved={puzzle3Solved}
                  onSolved={() => setPuzzle3Solved(true)}
                  onPreviousStage={() => goToStage(3)}
                  onReadLetter={() => goToStage(5)}
                />
              </motion.div>
            ) : null}

            {currentStage === 5 ? (
              <motion.div
                key="stage-5"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <FinalLetter
                  onRevisitPuzzles={() => goToStage(2)}
                  onReturnToCover={() => goToStage(1)}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  );
}
