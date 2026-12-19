"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Lightbulb,
  RotateCcw,
} from "lucide-react";
import { PUZZLE_3, type LetterFragmentItem } from "@/data/puzzles";
import {
  countCorrectPositions,
  getSequenceHint,
  isExactSequence,
  moveItem,
} from "@/lib/puzzle-utils";
import { CompletionScreen } from "@/components/CompletionScreen";
import { NavigationControls } from "@/components/NavigationControls";

interface LetterSequencePuzzleProps {
  initialSolved?: boolean;
  onSolved: () => void;
  onPreviousStage: () => void;
  onReadLetter: () => void;
}

interface SortableFragmentCardProps {
  fragment: LetterFragmentItem;
  index: number;
  total: number;
  isInRightSpot: boolean;
  isHinted: boolean;
  solved: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

function SortableFragmentCard({
  fragment,
  index,
  total,
  isInRightSpot,
  isHinted,
  solved,
  onMoveUp,
  onMoveDown,
}: SortableFragmentCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: fragment.id,
    disabled: solved,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={`flex items-center gap-2 rounded-[5px] border px-3 py-2.5 transition-colors sm:gap-3 sm:px-4 sm:py-3 ${
        isDragging
          ? "opacity-40 border-olive bg-linen"
          : solved
            ? "border-olive/45 bg-sage-soft/45"
            : isHinted
              ? "border-olive bg-sage-soft/55 ring-2 ring-olive/30"
              : isInRightSpot
                ? "border-olive/35 bg-card"
                : "border-border-paper bg-card hover:border-border-strong"
      }`}
    >
      {/* Left drag handle — touch-none ONLY here so vertical page scroll works smoothly */}
      {!solved ? (
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag fragment ${index + 1}: ${fragment.label}`}
          className="touch-none no-callout flex min-h-11 w-10 shrink-0 cursor-grab items-center justify-center rounded-[4px] text-ink-muted transition-colors hover:bg-linen hover:text-ink active:cursor-grabbing active:bg-linen"
        >
          <GripVertical className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : (
        <div
          aria-hidden="true"
          className="flex min-h-11 w-10 shrink-0 items-center justify-center text-olive-dark"
        >
          <Check className="h-4 w-4" />
        </div>
      )}

      {/* Fragment content */}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 text-left">
        <span className="font-serif text-xs italic text-ink-muted">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="font-serif text-lg font-medium tracking-[0.06em] text-ink sm:text-xl">
          {fragment.label}
        </span>
        {isInRightSpot && !solved ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-medium text-olive-dark">
            <Check className="h-2.5 w-2.5" aria-hidden="true" />
            In place
          </span>
        ) : null}
      </div>

      {/* Right accessible move buttons for one-hand mobile tapping & keyboard */}
      {!solved ? (
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={index === 0}
            aria-label={`Move "${fragment.label}" up`}
            className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-border-paper bg-paper/70 text-ink-soft transition-all hover:border-border-strong hover:text-ink active:scale-95 disabled:opacity-30"
          >
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={index === total - 1}
            aria-label={`Move "${fragment.label}" down`}
            className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-border-paper bg-paper/70 text-ink-soft transition-all hover:border-border-strong hover:text-ink active:scale-95 disabled:opacity-30"
          >
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function LetterSequencePuzzle({
  initialSolved = false,
  onSolved,
  onPreviousStage,
  onReadLetter,
}: LetterSequencePuzzleProps) {
  const fragmentMap = useMemo(() => {
    const map = new Map<string, LetterFragmentItem>();
    PUZZLE_3.fragments.forEach((item) => map.set(item.id, item));
    return map;
  }, []);

  const [order, setOrder] = useState<string[]>(() =>
    initialSolved ? [...PUZZLE_3.answerOrder] : [...PUZZLE_3.initialOrder],
  );
  const [solved, setSolved] = useState(initialSolved);
  const [showCompletion, setShowCompletion] = useState(initialSolved);
  const [showHint, setShowHint] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const completionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (completionTimerRef.current !== null) {
        window.clearTimeout(completionTimerRef.current);
      }
    };
  }, []);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 140, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const correctCount = countCorrectPositions(order, PUZZLE_3.answerOrder);

  const assembledPreview = solved
    ? PUZZLE_3.completedPhrase
    : order.map((id) => fragmentMap.get(id)?.label ?? "").join(" ");

  const hint = useMemo(() => {
    if (!showHint || solved) return null;
    return getSequenceHint(
      order,
      PUZZLE_3.answerOrder,
      (id) => fragmentMap.get(id)?.label ?? id,
    );
  }, [showHint, solved, order, fragmentMap]);

  const applyOrder = (nextOrder: string[]) => {
    setOrder(nextOrder);
    if (isExactSequence(nextOrder, PUZZLE_3.answerOrder)) {
      setSolved(true);
      setShowHint(false);
      onSolved();
      if (completionTimerRef.current !== null) {
        window.clearTimeout(completionTimerRef.current);
      }
      completionTimerRef.current = window.setTimeout(() => {
        completionTimerRef.current = null;
        setShowCompletion(true);
      }, 450);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    if (solved) return;

    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const fromIndex = order.indexOf(String(active.id));
    const toIndex = order.indexOf(String(over.id));
    if (fromIndex === -1 || toIndex === -1) return;

    applyOrder(moveItem(order, fromIndex, toIndex));
  };

  const handleReset = () => {
    if (completionTimerRef.current !== null) {
      window.clearTimeout(completionTimerRef.current);
      completionTimerRef.current = null;
    }
    setOrder([...PUZZLE_3.initialOrder]);
    setSolved(false);
    setShowCompletion(false);
    setShowHint(false);
    setActiveId(null);
  };

  const activeFragment = activeId ? fragmentMap.get(activeId) ?? null : null;

  return (
    <section
      aria-labelledby="puzzle3-title"
      className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-12"
    >
      <header className="mb-7 text-center sm:mb-9">
        <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-ink-muted">
          {PUZZLE_3.eyebrow}
        </p>
        <h2
          id="puzzle3-title"
          className="mt-3 font-serif text-3xl font-normal leading-tight text-ink sm:text-4xl"
        >
          {PUZZLE_3.title}
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-soft sm:text-[15px]">
          {PUZZLE_3.subtitle}
        </p>
      </header>

      <AnimatePresence mode="wait">
        {showCompletion ? (
          <motion.div
            key="completion"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <CompletionScreen
              onReadLetter={onReadLetter}
              onReviewPieces={() => setShowCompletion(false)}
            />
          </motion.div>
        ) : (
          <motion.div
            key="board"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-[6px] border border-border-paper bg-card/75 p-4 stationery-shadow sm:p-6"
          >
            {/* Live assembled phrase preview */}
            <div
              className={`mb-5 rounded-[5px] border px-4 py-4 text-center transition-colors ${
                solved
                  ? "border-olive/50 bg-sage-soft/55"
                  : "border-dashed border-border-strong bg-paper/80"
              }`}
            >
              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-ink-muted">
                Current line
              </span>
              <p className="mt-1.5 font-serif text-lg leading-snug tracking-[0.04em] text-ink sm:text-xl">
                {assembledPreview}
              </p>
            </div>

            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs leading-relaxed text-ink-soft sm:text-[13px]">
                {PUZZLE_3.instruction}
              </p>
              <span
                role="status"
                className="shrink-0 rounded-full border border-border-paper bg-paper px-3 py-1 text-xs font-medium text-ink-soft"
              >
                {correctCount} of {PUZZLE_3.answerOrder.length} pieces in place
              </span>
            </div>

            <DndContext
              id={PUZZLE_3.id}
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragCancel={() => setActiveId(null)}
            >
              <SortableContext
                items={order}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-2.5">
                  {order.map((fragmentId, index) => {
                    const fragment = fragmentMap.get(fragmentId);
                    if (!fragment) return null;
                    const isInRightSpot =
                      PUZZLE_3.answerOrder[index] === fragmentId;
                    const isHinted = hint?.expectedId === fragmentId;

                    return (
                      <SortableFragmentCard
                        key={fragment.id}
                        fragment={fragment}
                        index={index}
                        total={order.length}
                        isInRightSpot={isInRightSpot}
                        isHinted={isHinted}
                        solved={solved}
                        onMoveUp={() =>
                          applyOrder(moveItem(order, index, index - 1))
                        }
                        onMoveDown={() =>
                          applyOrder(moveItem(order, index, index + 1))
                        }
                      />
                    );
                  })}
                </div>
              </SortableContext>

              <DragOverlay dropAnimation={{ duration: 180, easing: "ease" }}>
                {activeFragment ? (
                  <div className="rounded-[5px] border border-olive bg-card px-5 py-3 font-serif text-lg font-medium tracking-[0.06em] text-ink tile-shadow-lifted">
                    {activeFragment.label}
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>

            {/* Controls bar */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {!solved ? (
                  <button
                    type="button"
                    onClick={() => setShowHint((prev) => !prev)}
                    aria-expanded={showHint}
                    className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-medium tracking-[0.04em] transition-all active:scale-[0.98] ${
                      showHint
                        ? "border-olive bg-sage-soft text-olive-dark"
                        : "border-border-paper bg-card text-ink-soft hover:border-border-strong hover:text-ink"
                    }`}
                  >
                    <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{showHint ? "Hide hint" : "Hint"}</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border-paper bg-card px-4 py-1.5 text-xs font-medium tracking-[0.04em] text-ink-soft transition-all hover:border-border-strong hover:text-ink active:scale-[0.98]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{solved ? "Replay puzzle" : "Reset"}</span>
                </button>
              </div>

              {solved ? (
                <button
                  type="button"
                  onClick={onReadLetter}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-olive px-6 py-2 text-sm font-medium text-card transition-colors hover:bg-olive-dark"
                >
                  <span>{PUZZLE_3.readLetterButtonLabel}</span>
                </button>
              ) : null}
            </div>

            <AnimatePresence initial={false}>
              {hint && !solved ? (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <p className="mt-3 rounded-[4px] border border-border-paper bg-paper px-4 py-3 text-sm text-ink-soft">
                    <span className="font-medium text-olive-dark">Hint:</span>{" "}
                    {hint.message}
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      <NavigationControls
        onPrevious={onPreviousStage}
        showSkip={!solved}
        skipLabel="Skip puzzle & read letter"
        onSkip={onReadLetter}
        showContinue={solved && !showCompletion}
        continuePrimary
        continueLabel={PUZZLE_3.readLetterButtonLabel}
        onContinue={onReadLetter}
      />
    </section>
  );
}
