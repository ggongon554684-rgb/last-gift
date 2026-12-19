"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Lightbulb, RotateCcw } from "lucide-react";
import type { WordPuzzleConfig, WordTileItem } from "@/data/puzzles";
import {
  getNextExpectedWordId,
  isExactSequence,
  moveItem,
  placeWordTile,
  removeWordTile,
} from "@/lib/puzzle-utils";

const ANSWER_ZONE_ID = "word-answer-zone";
const BANK_ZONE_ID = "word-bank-zone";

interface WordPuzzleProps {
  config: WordPuzzleConfig;
  initialSolved?: boolean;
  onSolved: () => void;
  variant?: "stage" | "memory";
}

interface SortableWordTileProps {
  tile: WordTileItem;
  zone: "answer" | "bank";
  isHinted: boolean;
  disabled: boolean;
  onTap: () => void;
  onRemoveKey?: () => void;
}

function SortableWordTile({
  tile,
  zone,
  isHinted,
  disabled,
  onTap,
  onRemoveKey,
}: SortableWordTileProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: tile.id,
    disabled,
    data: { zone },
  });

  const rotation = zone === "bank" ? tile.tiltDeg : 0;
  const dndTransform = CSS.Transform.toString(transform);

  return (
    <button
      ref={setNodeRef}
      type="button"
      style={{
        transform: dndTransform
          ? `${dndTransform} rotate(${rotation}deg)`
          : `rotate(${rotation}deg)`,
        transition,
      }}
      {...attributes}
      {...listeners}
      onClick={(event) => {
        event.stopPropagation();
        if (!disabled) {
          onTap();
        }
      }}
      onKeyDown={(event) => {
        if (zone === "bank" && event.key === "Enter") {
          event.preventDefault();
          if (!disabled) onTap();
          return;
        }
        if (zone === "answer" && (event.key === "Backspace" || event.key === "Delete")) {
          event.preventDefault();
          onRemoveKey?.();
          return;
        }
        listeners?.onKeyDown?.(event);
      }}
      aria-label={
        zone === "answer"
          ? `${tile.label}, placed. Tap or press Backspace to return, or use Space and arrows to reorder.`
          : `${tile.label}, in word tray. Tap or drag to place.`
      }
      className={`touch-none no-callout rounded-[4px] border px-3 py-2.5 text-[13px] font-medium tracking-[0.12em] transition-all min-h-11 active:scale-[0.97] sm:px-4 sm:py-2.5 sm:text-sm sm:tracking-[0.14em] ${
        isDragging
          ? "opacity-35 border-olive/60 bg-linen"
          : isHinted
            ? "border-olive bg-sage-soft text-olive-dark ring-2 ring-olive/35 tile-shadow"
            : zone === "answer"
              ? "border-border-strong bg-card text-ink tile-shadow hover:border-olive"
              : "border-border-paper bg-card text-ink tile-shadow hover:border-border-strong hover:bg-linen/50"
      } ${disabled ? "cursor-default" : "cursor-grab active:cursor-grabbing"}`}
    >
      {tile.label}
    </button>
  );
}

function DropContainer({
  id,
  children,
  className,
  ariaLabel,
}: {
  id: string;
  children: React.ReactNode;
  className: string;
  ariaLabel: string;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      aria-label={ariaLabel}
      className={`${className} transition-colors ${
        isOver ? "border-olive bg-sage-soft/45" : ""
      }`}
    >
      {children}
    </div>
  );
}

export function WordPuzzle({
  config,
  initialSolved = false,
  onSolved,
  variant = "stage",
}: WordPuzzleProps) {
  const tileMap = useMemo(() => {
    const map = new Map<string, WordTileItem>();
    config.tiles.forEach((tile) => map.set(tile.id, tile));
    return map;
  }, [config.tiles]);

  const [placed, setPlaced] = useState<string[]>(() =>
    initialSolved ? [...config.answerOrder] : [],
  );
  const [bank, setBank] = useState<string[]>(() =>
    initialSolved ? [] : [...config.initialOrder],
  );
  const [solved, setSolved] = useState(initialSolved);
  const [showHint, setShowHint] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [wrongNotice, setWrongNotice] = useState(false);

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 160, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const checkSolution = (nextPlaced: string[]) => {
    if (nextPlaced.length === config.answerOrder.length) {
      if (isExactSequence(nextPlaced, config.answerOrder)) {
        setSolved(true);
        setWrongNotice(false);
        setShowHint(false);
        onSolved();
      } else {
        setWrongNotice(true);
      }
    } else {
      setWrongNotice(false);
    }
  };

  const handleTapFromBank = (tileId: string) => {
    if (solved) return;
    const next = placeWordTile(placed, bank, tileId);
    setPlaced(next.placed);
    setBank(next.bank);
    checkSolution(next.placed);
  };

  const handleTapFromAnswer = (tileId: string) => {
    if (solved) return;
    const next = removeWordTile(placed, bank, tileId);
    setPlaced(next.placed);
    setBank(next.bank);
    setWrongNotice(false);
  };

  const handleReset = () => {
    setPlaced([]);
    setBank([...config.initialOrder]);
    setSolved(false);
    setShowHint(false);
    setWrongNotice(false);
    setActiveId(null);
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    if (solved) return;

    const { active, over } = event;
    if (!over) return;

    const draggedId = String(active.id);
    const overId = String(over.id);

    const activeInAnswer = placed.includes(draggedId);
    const overInAnswer = placed.includes(overId) || overId === ANSWER_ZONE_ID;
    const overInBank = bank.includes(overId) || overId === BANK_ZONE_ID;

    if (activeInAnswer && overInAnswer) {
      const fromIndex = placed.indexOf(draggedId);
      const toIndex =
        overId === ANSWER_ZONE_ID ? placed.length - 1 : placed.indexOf(overId);
      if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
        const nextPlaced = moveItem(placed, fromIndex, toIndex);
        setPlaced(nextPlaced);
        checkSolution(nextPlaced);
      }
      return;
    }

    if (!activeInAnswer && overInAnswer) {
      const insertIndex =
        overId === ANSWER_ZONE_ID ? placed.length : placed.indexOf(overId);
      const next = placeWordTile(
        placed,
        bank,
        draggedId,
        insertIndex === -1 ? placed.length : insertIndex,
      );
      setPlaced(next.placed);
      setBank(next.bank);
      checkSolution(next.placed);
      return;
    }

    if (activeInAnswer && overInBank) {
      const next = removeWordTile(placed, bank, draggedId);
      setPlaced(next.placed);
      setBank(next.bank);
      setWrongNotice(false);
      return;
    }

    if (!activeInAnswer && overInBank && bank.includes(overId)) {
      const fromIndex = bank.indexOf(draggedId);
      const toIndex = bank.indexOf(overId);
      if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
        setBank(moveItem(bank, fromIndex, toIndex));
      }
    }
  };

  const nextHintId =
    showHint && !solved
      ? getNextExpectedWordId(placed, config.answerOrder)
      : null;

  const activeTile = activeId ? tileMap.get(activeId) ?? null : null;

  return (
    <div className="w-full">
      {!solved ? (
        <p className="mb-4 text-sm leading-relaxed text-ink-soft">
          {config.instruction}
        </p>
      ) : null}

      <DndContext
        id={config.id}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        {/* Ruled sentence strip */}
        <DropContainer
          id={ANSWER_ZONE_ID}
          ariaLabel="Arranged sentence area"
          className={`relative min-h-[108px] rounded-[6px] border px-4 py-5 sm:px-6 ${
            solved
              ? "border-olive/50 bg-sage-soft/55"
              : "border-dashed border-border-strong bg-card/85 paper-ruled"
          }`}
        >
          {solved ? (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center justify-center py-2 text-center"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-olive/30 bg-card/90 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-olive-dark">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Complete
              </span>
              <p
                className={`mt-4 font-serif leading-snug text-ink ${
                  variant === "stage"
                    ? "text-2xl sm:text-[1.9rem]"
                    : "text-xl sm:text-2xl"
                }`}
              >
                &ldquo;{config.completedSentence}&rdquo;
              </p>
              <p className="mt-2.5 text-sm text-ink-soft">
                {config.completionTitle}
              </p>
            </motion.div>
          ) : (
            <SortableContext items={placed} strategy={rectSortingStrategy}>
              {placed.length === 0 ? (
                <div className="flex min-h-[64px] items-center justify-center text-center">
                  <span className="font-serif text-[15px] italic text-ink-muted">
                    Place words here in order...
                  </span>
                </div>
              ) : (
                <div className="flex min-h-[64px] flex-wrap items-center justify-center gap-2 sm:gap-2.5">
                  {placed.map((tileId) => {
                    const tile = tileMap.get(tileId);
                    if (!tile) return null;
                    return (
                      <SortableWordTile
                        key={tile.id}
                        tile={tile}
                        zone="answer"
                        isHinted={false}
                        disabled={solved}
                        onTap={() => handleTapFromAnswer(tile.id)}
                        onRemoveKey={() => handleTapFromAnswer(tile.id)}
                      />
                    );
                  })}
                </div>
              )}
            </SortableContext>
          )}
        </DropContainer>

        {/* Feedback / gentle mismatch notice */}
        <AnimatePresence initial={false}>
          {wrongNotice && !solved ? (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              role="status"
              className="mt-3 text-center text-sm italic text-clay"
            >
              Almost — that order doesn&apos;t quite read right yet. Tap or drag any word to adjust it.
            </motion.p>
          ) : null}
        </AnimatePresence>

        {/* Word tray */}
        {!solved ? (
          <DropContainer
            id={BANK_ZONE_ID}
            ariaLabel="Available word tiles"
            className="mt-4 min-h-[84px] rounded-[6px] border border-border-paper bg-linen/55 px-4 py-5 sm:px-6"
          >
            <SortableContext items={bank} strategy={rectSortingStrategy}>
              {bank.length === 0 ? (
                <p className="py-2 text-center text-xs tracking-[0.06em] text-ink-muted">
                  All tiles placed — tap any word above to move it back.
                </p>
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                  {bank.map((tileId) => {
                    const tile = tileMap.get(tileId);
                    if (!tile) return null;
                    return (
                      <SortableWordTile
                        key={tile.id}
                        tile={tile}
                        zone="bank"
                        isHinted={nextHintId === tile.id}
                        disabled={solved}
                        onTap={() => handleTapFromBank(tile.id)}
                      />
                    );
                  })}
                </div>
              )}
            </SortableContext>
          </DropContainer>
        ) : null}

        <DragOverlay dropAnimation={{ duration: 180, easing: "ease" }}>
          {activeTile ? (
            <div className="select-none rounded-[4px] border border-olive bg-card px-4 py-2.5 text-sm font-medium tracking-[0.14em] text-ink tile-shadow-lifted">
              {activeTile.label}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Hint & Reset bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {!solved ? (
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              aria-expanded={showHint}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-medium tracking-[0.04em] transition-all active:scale-[0.98] ${
                showHint
                  ? "border-olive bg-sage-soft text-olive-dark"
                  : "border-border-paper bg-card/80 text-ink-soft hover:border-border-strong hover:text-ink"
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showHint ? "Hide hint" : "Hint"}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border-paper bg-card/80 px-4 py-1.5 text-xs font-medium tracking-[0.04em] text-ink-soft transition-all hover:border-border-strong hover:text-ink active:scale-[0.98]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{solved ? "Replay puzzle" : "Reset"}</span>
          </button>
        </div>

        {!solved ? (
          <span className="text-xs text-ink-muted">
            {placed.length} of {config.answerOrder.length} placed
          </span>
        ) : null}
      </div>

      {/* Hint reveal note */}
      <AnimatePresence initial={false}>
        {showHint && !solved ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <p className="mt-3 rounded-[4px] border border-border-paper bg-card/90 px-4 py-3 text-sm text-ink-soft">
              <span className="font-medium text-olive-dark">Hint:</span>{" "}
              {config.hintText}
              {nextHintId && tileMap.get(nextHintId) ? (
                <span>
                  {" "}
                  Next word highlighted:{" "}
                  <strong className="font-medium text-ink">
                    {tileMap.get(nextHintId)?.label}
                  </strong>
                  .
                </span>
              ) : null}
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
