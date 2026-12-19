"use client";

import { Check } from "lucide-react";
import { STAGE_META, type StageMeta } from "@/data/letter";

interface ProgressIndicatorProps {
  currentStage: StageMeta["id"];
  maxReachedStage: StageMeta["id"];
  completedStages?: readonly number[];
  onSelectStage: (stage: StageMeta["id"]) => void;
}

export function ProgressIndicator({
  currentStage,
  maxReachedStage,
  completedStages = [],
  onSelectStage,
}: ProgressIndicatorProps) {
  const activeMeta =
    STAGE_META.find((stage) => stage.id === currentStage) ?? STAGE_META[0];

  return (
    <nav aria-label="Reading progress" className="min-w-0">
      {/* Desktop: subtle roman numeral + label trail */}
      <ol className="hidden items-center gap-1 md:flex">
        {STAGE_META.map((stage, index) => {
          const isCurrent = stage.id === currentStage;
          const isCompleted = completedStages.includes(stage.id);
          const isReached = stage.id <= maxReachedStage || isCompleted;

          return (
            <li key={stage.id} className="flex items-center">
              <button
                type="button"
                onClick={() => isReached && onSelectStage(stage.id)}
                disabled={!isReached}
                aria-current={isCurrent ? "step" : undefined}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs tracking-[0.06em] transition-colors ${
                  isCurrent
                    ? "bg-linen font-medium text-ink"
                    : isReached
                      ? "text-ink-soft hover:bg-linen/60 hover:text-ink"
                      : "text-ink-muted/55"
                }`}
              >
                {isCompleted && !isCurrent ? (
                  <Check
                    className="h-3 w-3 text-olive-dark"
                    aria-hidden="true"
                  />
                ) : (
                  <span className="font-serif italic">{stage.numeral}.</span>
                )}
                <span>{stage.label}</span>
              </button>
              {index < STAGE_META.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={`mx-0.5 h-px w-3 ${
                    stage.id < maxReachedStage
                      ? "bg-border-strong"
                      : "bg-border-paper"
                  }`}
                />
              ) : null}
            </li>
          );
        })}
      </ol>

      {/* Mobile: compact dot indicator with generous thumb hit targets */}
      <div className="flex min-w-0 items-center gap-1.5 md:hidden">
        <div className="flex shrink-0 items-center" role="list">
          {STAGE_META.map((stage) => {
            const isCurrent = stage.id === currentStage;
            const isCompleted = completedStages.includes(stage.id);
            const isReached = stage.id <= maxReachedStage || isCompleted;

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => isReached && onSelectStage(stage.id)}
                disabled={!isReached}
                aria-label={`Stage ${stage.id}: ${stage.label}`}
                aria-current={isCurrent ? "step" : undefined}
                className="inline-flex h-10 items-center justify-center px-1 active:scale-95"
              >
                <span
                  aria-hidden="true"
                  className={`block h-2 rounded-full transition-all ${
                    isCurrent
                      ? "w-5 bg-olive"
                      : isCompleted
                        ? "w-2 bg-olive/70"
                        : isReached
                          ? "w-2 bg-border-strong"
                          : "w-2 bg-border-paper"
                  }`}
                />
              </button>
            );
          })}
        </div>
        <span className="truncate text-xs font-medium tracking-[0.04em] text-ink-soft">
          <span className="font-serif italic">{activeMeta.numeral}.</span>{" "}
          {activeMeta.shortLabel}
        </span>
      </div>
    </nav>
  );
}
