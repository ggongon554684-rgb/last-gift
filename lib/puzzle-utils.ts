/**
 * Pure utility functions for puzzle interactions, hints, and completion checks.
 */

export function isExactSequence(
  current: readonly string[],
  answer: readonly string[],
): boolean {
  if (current.length !== answer.length) {
    return false;
  }

  for (let i = 0; i < current.length; i += 1) {
    if (current[i] !== answer[i]) {
      return false;
    }
  }

  return true;
}

export function countCorrectPositions(
  current: readonly string[],
  answer: readonly string[],
): number {
  const length = Math.min(current.length, answer.length);
  let count = 0;

  for (let i = 0; i < length; i += 1) {
    if (current[i] === answer[i]) {
      count += 1;
    }
  }

  return count;
}

export function moveItem<T>(
  list: readonly T[],
  fromIndex: number,
  toIndex: number,
): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= list.length ||
    toIndex >= list.length ||
    fromIndex === toIndex
  ) {
    return [...list];
  }

  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function placeWordTile(
  placed: readonly string[],
  bank: readonly string[],
  tileId: string,
  insertIndex?: number,
): { placed: string[]; bank: string[] } {
  const nextPlaced = placed.filter((id) => id !== tileId);
  const nextBank = bank.filter((id) => id !== tileId);

  if (!placed.includes(tileId) && !bank.includes(tileId)) {
    return { placed: [...placed], bank: [...bank] };
  }

  const targetIndex =
    insertIndex === undefined
      ? nextPlaced.length
      : Math.max(0, Math.min(insertIndex, nextPlaced.length));

  nextPlaced.splice(targetIndex, 0, tileId);

  return { placed: nextPlaced, bank: nextBank };
}

export function removeWordTile(
  placed: readonly string[],
  bank: readonly string[],
  tileId: string,
): { placed: string[]; bank: string[] } {
  if (!placed.includes(tileId)) {
    return { placed: [...placed], bank: [...bank] };
  }

  return {
    placed: placed.filter((id) => id !== tileId),
    bank: bank.includes(tileId) ? [...bank] : [...bank, tileId],
  };
}

export function getNextExpectedWordId(
  placed: readonly string[],
  answer: readonly string[],
): string | null {
  for (let i = 0; i < answer.length; i += 1) {
    if (placed[i] !== answer[i]) {
      return answer[i];
    }
  }

  return null;
}

export interface SequenceHint {
  targetIndex: number;
  expectedId: string;
  message: string;
}

export function getSequenceHint(
  currentOrder: readonly string[],
  answerOrder: readonly string[],
  getLabel: (id: string) => string,
): SequenceHint | null {
  for (let i = 0; i < answerOrder.length; i += 1) {
    const expectedId = answerOrder[i];
    if (currentOrder[i] !== expectedId) {
      const position = i + 1;
      const ordinal = formatOrdinal(position);
      return {
        targetIndex: i,
        expectedId,
        message: `Look for "${getLabel(expectedId)}" — it belongs in the ${ordinal} spot.`,
      };
    }
  }

  return null;
}

function formatOrdinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) {
    return `${n}th`;
  }
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function placeGreetingTile(
  cardTiles: Record<string, readonly string[]>,
  tray: readonly string[],
  tileId: string,
  targetCardId: string,
  maxSlots: number,
): { cardTiles: Record<string, string[]>; tray: string[] } {
  const nextCards: Record<string, string[]> = {};
  for (const [cardId, tiles] of Object.entries(cardTiles)) {
    nextCards[cardId] = tiles.filter((id) => id !== tileId);
  }

  let nextTray = tray.filter((id) => id !== tileId);
  const targetList = nextCards[targetCardId] ? [...nextCards[targetCardId]] : [];

  if (maxSlots > 0 && targetList.length >= maxSlots) {
    const displaced = targetList.pop();
    if (displaced && !nextTray.includes(displaced)) {
      nextTray = [...nextTray, displaced];
    }
  }

  targetList.push(tileId);
  nextCards[targetCardId] = targetList;

  return { cardTiles: nextCards, tray: nextTray };
}

export function removeGreetingTile(
  cardTiles: Record<string, readonly string[]>,
  tray: readonly string[],
  tileId: string,
): { cardTiles: Record<string, string[]>; tray: string[] } {
  let removed = false;
  const nextCards: Record<string, string[]> = {};

  for (const [cardId, tiles] of Object.entries(cardTiles)) {
    if (tiles.includes(tileId)) {
      removed = true;
      nextCards[cardId] = tiles.filter((id) => id !== tileId);
    } else {
      nextCards[cardId] = [...tiles];
    }
  }

  if (!removed) {
    return { cardTiles: nextCards, tray: [...tray] };
  }

  return {
    cardTiles: nextCards,
    tray: tray.includes(tileId) ? [...tray] : [...tray, tileId],
  };
}

export function areAllGreetingsSolved(
  cardTiles: Record<string, readonly string[]>,
  cards: readonly { id: string; answerOrder: readonly string[] }[],
): boolean {
  if (cards.length === 0) {
    return false;
  }

  return cards.every((card) =>
    isExactSequence(cardTiles[card.id] ?? [], card.answerOrder),
  );
}
