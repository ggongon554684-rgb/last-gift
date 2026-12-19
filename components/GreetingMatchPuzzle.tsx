"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Lightbulb, RotateCcw } from "lucide-react";
import {
  PUZZLE_2,
  type GreetingCardConfig,
  type GreetingWordTile,
} from "@/data/puzzles";
import {
  areAllGreetingsSolved,
  isExactSequence,
  placeGreetingTile,
  removeGreetingTile,
} from "@/lib/puzzle-utils";
import { NavigationControls } from "@/components/NavigationControls";

const TRAY_DROP_ID = "greeting-word-tray";

interface GreetingMatchPuzzleProps {
  initialSolved?: boolean;
  onSolved: () => void;
  onPreviousStage: () => void;
  onNextStage: () => void;
}

function buildInitialCardTiles(solved: boolean): Record<string, string[]> {
  const state: Record<string, string[]> = {};
  for (const card of PUZZLE_2.cards) {
    state[card.id] = solved ? [...card.answerOrder] : [];
  }
  return state;
}

function CardEmblem({ theme }: { theme: GreetingCardConfig["theme"] }) {
  if (theme === "morning") {
    return (
      <div
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-clay/30 bg-[#F7EEDB]"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-clay" fill="none">
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.5 1.5M16.5 16.5L18 18M18 6l-1.5 1.5M7.5 16.5L6 18"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-olive/30 bg-sage-soft/75"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4 text-olive" fill="none">
        <path
          d="M5 13c2.5-3.2 5-3.2 7 0s4.5 3.2 7 0"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="12" cy="7.5" r="1.4" fill="currentColor" />
      </svg>
    </div>
  );
}

function DraggableWordTile({
  tile,
  zone,
  selected,
  hinted,
  disabled,
  onTap,
}: {
  tile: GreetingWordTile;
  zone: "tray" | "card";
  selected: boolean;
  hinted: boolean;
  disabled: boolean;
  onTap: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: tile.id,
      disabled,
    });

  const rotation = zone === "tray" ? tile.tiltDeg : 0;
  const dndTransform = CSS.Translate.toString(transform);

  return (
    <button
      ref={setNodeRef}
      type="button"
      style={{
        transform: dndTransform
          ? `${dndTransform} rotate(${rotation}deg)`
          : `rotate(${rotation}deg)`,
      }}
      {...attributes}
      {...listeners}
      onClick={(event) => {
        event.stopPropagation();
        if (!disabled) onTap();
      }}
      aria-pressed={zone === "tray" ? selected : undefined}
      aria-label={
        zone === "card"
          ? `${tile.label}, placed. Tap or drag to move or return.`
          : `${tile.label}, in word tray. Tap or drag onto a greeting card.`
      }
      className={`touch-none no-callout inline-flex min-h-11 items-center justify-center rounded-[4px] border px-4 py-2 text-[13px] font-medium tracking-[0.12em] transition-all active:scale-[0.97] sm:text-sm ${
        isDragging
          ? "opacity-35 border-olive bg-linen"
          : selected
            ? "border-olive bg-sage-soft text-olive-dark ring-2 ring-olive/40 tile-shadow-lifted"
            : hinted
              ? "border-olive bg-sage-soft/65 text-olive-dark ring-2 ring-olive/30 tile-shadow"
              : zone === "card"
                ? "border-border-strong bg-card text-ink tile-shadow hover:border-olive"
                : "border-border-paper bg-card text-ink tile-shadow hover:border-border-strong hover:bg-linen/50"
      } ${disabled ? "cursor-default" : "cursor-grab active:cursor-grabbing"}`}
    >
      {tile.label}
    </button>
  );
}

function GreetingPaperCard({
  card,
  placedIds,
  tileMap,
  isSelected,
  isReadyTarget,
  isHinted,
  isSolved,
  onCardTap,
  onReturnTile,
}: {
  card: GreetingCardConfig;
  placedIds: string[];
  tileMap: Map<string, GreetingWordTile>;
  isSelected: boolean;
  isReadyTarget: boolean;
  isHinted: boolean;
  isSolved: boolean;
  onCardTap: () => void;
  onReturnTile: (tileId: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `card-${card.id}`,
    disabled: isSolved,
  });

  const surfaceTone =
    card.theme === "morning" ? "bg-[#FCF8EF]" : "bg-[#FAF6EC]";

  const emptyCount = Math.max(0, card.answerOrder.length - placedIds.length);

  return (
    <motion.div
      ref={setNodeRef}
      layout
      onClick={() => {
        if (!isSolved) onCardTap();
      }}
      role={!isSolved ? "button" : undefined}
      tabIndex={!isSolved ? 0 : undefined}
      onKeyDown={(event) => {
        if (!isSolved && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onCardTap();
        }
      }}
      aria-label={
        isSolved
          ? `${card.eyebrow}: ${card.completedText}, completed.`
          : `${card.eyebrow}: ${card.title}. Needs ${card.answerOrder.length} word${card.answerOrder.length > 1 ? "s" : ""}.`
      }
      className={`flex min-h-[172px] flex-col rounded-[6px] border p-4 text-left transition-all sm:p-5 ${
        isSolved
          ? "border-olive/55 bg-sage-soft/55"
          : isOver
            ? "border-olive bg-sage-soft/65 scale-[1.01]"
            : isSelected
              ? "border-olive bg-sage-soft/35 ring-2 ring-olive/35"
              : isHinted
                ? "border-dashed border-olive bg-sage-soft/25 ring-2 ring-olive/25"
                : isReadyTarget
                  ? `border-dashed border-olive/70 ${surfaceTone} hover:bg-sage-soft/25`
                  : `border-border-paper ${surfaceTone} hover:border-border-strong`
      } ${!isSolved ? "cursor-pointer" : ""}`}
    >
      <div className="flex items-start justify-between gap-2 border-b border-border-paper/75 pb-3">
        <div className="min-w-0">
          <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-ink-muted">
            {card.eyebrow}
          </span>
          <p className="mt-0.5 font-serif text-base text-ink-soft">
            {card.title}
          </p>
        </div>
        <CardEmblem theme={card.theme} />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center py-4">
        {isSolved ? (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center text-center"
          >
            <span className="inline-flex items-center gap-1 rounded-full border border-olive/30 bg-card/90 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-olive-dark">
              <Check className="h-3 w-3" aria-hidden="true" />
              Matched
            </span>
            <p className="mt-3 font-serif text-2xl tracking-[0.04em] text-ink sm:text-[1.6rem]">
              {card.completedText}
            </p>
          </motion.div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {placedIds.map((tileId) => {
              const tile = tileMap.get(tileId);
              if (!tile) return null;
              return (
                <DraggableWordTile
                  key={tile.id}
                  tile={tile}
                  zone="card"
                  selected={false}
                  hinted={false}
                  disabled={isSolved}
                  onTap={() => onReturnTile(tile.id)}
                />
              );
            })}

            {Array.from({ length: emptyCount }).map((_, idx) => (
              <span
                key={`slot-${card.id}-${idx}`}
                className="inline-flex min-h-11 min-w-[82px] items-center justify-center rounded-[4px] border border-dashed border-border-strong bg-paper/75 px-3 text-[11px] uppercase tracking-[0.12em] text-ink-muted"
              >
                {isReadyTarget ? "Place" : "Word"}
              </span>
            ))}
          </div>
        )}
      </div>

      {!isSolved ? (
        <p className="text-center text-[11px] text-ink-muted">
          {isSelected
            ? "Now tap a word below"
            : placedIds.length > 0
              ? "Tap a placed word to return it"
              : `${card.answerOrder.length} word${card.answerOrder.length > 1 ? "s" : ""}`}
        </p>
      ) : null}
    </motion.div>
  );
}

function TrayContainer({ children }: { children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: TRAY_DROP_ID });

  return (
    <div
      ref={setNodeRef}
      aria-label="Scattered word tiles"
      className={`mt-4 min-h-[92px] rounded-[6px] border px-4 py-5 transition-colors sm:px-6 ${
        isOver
          ? "border-olive bg-sage-soft/45"
          : "border-border-paper bg-linen/55"
      }`}
    >
      {children}
    </div>
  );
}

export function GreetingMatchPuzzle({
  initialSolved = false,
  onSolved,
  onPreviousStage,
  onNextStage,
}: GreetingMatchPuzzleProps) {
  const tileMap = useMemo(() => {
    const map = new Map<string, GreetingWordTile>();
    PUZZLE_2.tiles.forEach((tile) => map.set(tile.id, tile));
    return map;
  }, []);

  const [cardTiles, setCardTiles] = useState<Record<string, string[]>>(() =>
    buildInitialCardTiles(initialSolved),
  );
  const [tray, setTray] = useState<string[]>(() =>
    initialSolved ? [] : [...PUZZLE_2.initialTrayOrder],
  );
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  const solved = areAllGreetingsSolved(cardTiles, PUZZLE_2.cards);
  const allPlacedWrong = tray.length === 0 && !solved;

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 8 },
    }),
    useSensor(KeyboardSensor),
  );

  const commitPlace = (tileId: string, cardId: string) => {
    const card = PUZZLE_2.cards.find((c) => c.id === cardId);
    if (!card) return;

    const next = placeGreetingTile(
      cardTiles,
      tray,
      tileId,
      cardId,
      card.answerOrder.length,
    );
    setCardTiles(next.cardTiles);
    setTray(next.tray);
    setSelectedTileId(null);
    setSelectedCardId(null);

    if (areAllGreetingsSolved(next.cardTiles, PUZZLE_2.cards)) {
      setShowHint(false);
      onSolved();
    }
  };

  const commitReturn = (tileId: string) => {
    if (solved) return;
    const next = removeGreetingTile(cardTiles, tray, tileId);
    setCardTiles(next.cardTiles);
    setTray(next.tray);
    setSelectedTileId(null);
  };

  const handleTileTap = (tileId: string) => {
    if (solved) return;

    if (selectedCardId) {
      commitPlace(tileId, selectedCardId);
      return;
    }

    setSelectedTileId((prev) => (prev === tileId ? null : tileId));
  };

  const handleCardTap = (cardId: string) => {
    if (solved) return;

    if (selectedTileId) {
      commitPlace(selectedTileId, cardId);
      return;
    }

    setSelectedCardId((prev) => (prev === cardId ? null : cardId));
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(String(event.active.id));
    setSelectedTileId(null);
    setSelectedCardId(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragId(null);
    if (!over || solved) return;

    const tileId = String(active.id);
    const overId = String(over.id);

    if (overId === TRAY_DROP_ID) {
      commitReturn(tileId);
      return;
    }

    if (overId.startsWith("card-")) {
      const cardId = overId.replace("card-", "");
      commitPlace(tileId, cardId);
    }
  };

  const handleReset = () => {
    setCardTiles(buildInitialCardTiles(false));
    setTray([...PUZZLE_2.initialTrayOrder]);
    setSelectedTileId(null);
    setSelectedCardId(null);
    setActiveDragId(null);
    setShowHint(false);
  };

  // Hint targets the first unsolved card and its next expected tile
  const hintInfo = (() => {
    if (!showHint || solved) return null;
    for (const card of PUZZLE_2.cards) {
      const current = cardTiles[card.id] ?? [];
      if (!isExactSequence(current, card.answerOrder)) {
        for (let i = 0; i < card.answerOrder.length; i += 1) {
          if (current[i] !== card.answerOrder[i]) {
            return { cardId: card.id, tileId: card.answerOrder[i] };
          }
        }
      }
    }
    return null;
  })();

  const activeTile = activeDragId ? tileMap.get(activeDragId) ?? null : null;
  const matchedCardsCount = PUZZLE_2.cards.filter((card) =>
    isExactSequence(cardTiles[card.id] ?? [], card.answerOrder),
  ).length;

  return (
    <section
      aria-labelledby="puzzle2-title"
      className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-12"
    >
      <header className="mb-7 text-center sm:mb-9">
        <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-ink-muted">
          {PUZZLE_2.eyebrow}
        </p>
        <h2
          id="puzzle2-title"
          className="mt-3 font-serif text-3xl font-normal leading-tight text-ink sm:text-4xl"
        >
          {PUZZLE_2.title}
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-soft sm:text-[15px]">
          {PUZZLE_2.subtitle}
        </p>
      </header>

      <div className="rounded-[6px] border border-border-paper bg-card/75 p-4 stationery-shadow sm:p-7">
        {!solved ? (
          <p className="mb-4 text-sm leading-relaxed text-ink-soft">
            {PUZZLE_2.instruction}
          </p>
        ) : null}

        <DndContext
          id={PUZZLE_2.id}
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveDragId(null)}
        >
          {/* Two paper greeting cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {PUZZLE_2.cards.map((card) => {
              const placedIds = cardTiles[card.id] ?? [];
              const cardSolved = isExactSequence(placedIds, card.answerOrder);

              return (
                <GreetingPaperCard
                  key={card.id}
                  card={card}
                  placedIds={placedIds}
                  tileMap={tileMap}
                  isSelected={selectedCardId === card.id}
                  isReadyTarget={selectedTileId !== null && !cardSolved}
                  isHinted={hintInfo?.cardId === card.id}
                  isSolved={cardSolved}
                  onCardTap={() => handleCardTap(card.id)}
                  onReturnTile={commitReturn}
                />
              );
            })}
          </div>

          {/* Gentle mismatch feedback when all tiles are placed wrongly */}
          <AnimatePresence initial={false}>
            {allPlacedWrong ? (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                role="status"
                className="mt-3 text-center text-sm italic text-clay"
              >
                Almost — tap any placed word to return it, or drag it into the
                right card.
              </motion.p>
            ) : null}
          </AnimatePresence>

          {/* Word tile tray */}
          {!solved ? (
            <TrayContainer>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                <span>Word tiles</span>
                {selectedTileId ? (
                  <span className="font-medium text-olive-dark">
                    Tap a card above for {tileMap.get(selectedTileId)?.label}
                  </span>
                ) : selectedCardId ? (
                  <span className="font-medium text-olive-dark">
                    Tap a word below
                  </span>
                ) : null}
              </div>

              {tray.length === 0 ? (
                <p className="py-2 text-center text-xs tracking-[0.04em] text-ink-muted">
                  All words placed — tap any word above to move it back.
                </p>
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                  {tray.map((tileId) => {
                    const tile = tileMap.get(tileId);
                    if (!tile) return null;
                    return (
                      <DraggableWordTile
                        key={tile.id}
                        tile={tile}
                        zone="tray"
                        selected={selectedTileId === tile.id}
                        hinted={hintInfo?.tileId === tile.id}
                        disabled={solved}
                        onTap={() => handleTileTap(tile.id)}
                      />
                    );
                  })}
                </div>
              )}
            </TrayContainer>
          ) : null}

          <DragOverlay dropAnimation={{ duration: 160, easing: "ease" }}>
            {activeTile ? (
              <div className="inline-flex min-h-11 items-center justify-center rounded-[4px] border border-olive bg-card px-4 py-2 text-sm font-medium tracking-[0.12em] text-ink tile-shadow-lifted">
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
              {matchedCardsCount} of {PUZZLE_2.cards.length} greetings complete
            </span>
          ) : null}
        </div>

        <AnimatePresence initial={false}>
          {showHint && !solved ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <p className="mt-3 rounded-[4px] border border-border-paper bg-paper px-4 py-3 text-sm text-ink-soft">
                <span className="font-medium text-olive-dark">Hint:</span>{" "}
                {PUZZLE_2.hintText}
              </p>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Personal reflection reveal */}
        <AnimatePresence initial={false}>
          {solved ? (
            <motion.div
              key="greeting-reflection"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 rounded-[5px] border border-border-paper bg-paper/90 p-5 sm:p-6"
            >
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-ink-muted">
                A note remembered
              </p>
              <blockquote className="mt-3 font-serif text-[17px] leading-[1.85] text-ink sm:text-[18.5px]">
                &ldquo;{PUZZLE_2.reflection}&rdquo;
              </blockquote>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <NavigationControls
        onPrevious={onPreviousStage}
        showSkip={!solved}
        skipLabel="Skip puzzle"
        onSkip={onNextStage}
        showContinue={solved}
        continuePrimary
        continueLabel="Continue to Puzzle 03"
        onContinue={onNextStage}
      />
    </section>
  );
}
