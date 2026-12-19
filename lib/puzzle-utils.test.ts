import test from "node:test";
import assert from "node:assert/strict";
import {
  areAllGreetingsSolved,
  countCorrectPositions,
  getNextExpectedWordId,
  getSequenceHint,
  isExactSequence,
  moveItem,
  placeGreetingTile,
  placeWordTile,
  removeGreetingTile,
  removeWordTile,
} from "./puzzle-utils.ts";
import { PUZZLE_1, PUZZLE_2, PUZZLE_3 } from "../data/puzzles.ts";

test("isExactSequence matches identical order and rejects mismatches", () => {
  assert.equal(isExactSequence(["a", "b", "c"], ["a", "b", "c"]), true);
  assert.equal(isExactSequence(["a", "c", "b"], ["a", "b", "c"]), false);
  assert.equal(isExactSequence(["a", "b"], ["a", "b", "c"]), false);
});

test("countCorrectPositions counts exact index matches", () => {
  assert.equal(countCorrectPositions(["f1", "f3", "f2"], ["f1", "f2", "f3"]), 1);
  assert.equal(countCorrectPositions(["f3", "f1", "f2"], ["f1", "f2", "f3"]), 0);
  assert.equal(countCorrectPositions(["f1", "f2", "f3"], ["f1", "f2", "f3"]), 3);
});

test("moveItem reorders immutably and handles edge indices", () => {
  const original = ["a", "b", "c", "d"];
  const moved = moveItem(original, 0, 2);
  assert.deepEqual(moved, ["b", "c", "a", "d"]);
  assert.deepEqual(original, ["a", "b", "c", "d"]);
  assert.deepEqual(moveItem(original, 1, 1), ["a", "b", "c", "d"]);
  assert.deepEqual(moveItem(original, -1, 2), ["a", "b", "c", "d"]);
});

test("Puzzle 01: place, remove, incorrect order, and exact completion", () => {
  assert.equal(isExactSequence(PUZZLE_1.initialOrder, PUZZLE_1.answerOrder), false);
  assert.equal(PUZZLE_1.completedSentence, "Some things are worth saying, even late.");
  assert.equal(
    PUZZLE_1.completionTitle,
    "Well, that wasn't so difficult, was it? HAHAHA.",
  );

  const step1 = placeWordTile([], PUZZLE_1.initialOrder, "some");
  const step2 = placeWordTile(step1.placed, step1.bank, "late");
  assert.deepEqual(step2.placed, ["some", "late"]);
  assert.equal(isExactSequence(step2.placed, PUZZLE_1.answerOrder), false);

  const returned = removeWordTile(step2.placed, step2.bank, "late");
  assert.deepEqual(returned.placed, ["some"]);
  assert.equal(returned.bank.includes("late"), true);

  assert.equal(getNextExpectedWordId(["some"], PUZZLE_1.answerOrder), "things");
  assert.equal(getNextExpectedWordId(PUZZLE_1.answerOrder, PUZZLE_1.answerOrder), null);
});

test("placeWordTile ignores unknown tile ids", () => {
  assert.deepEqual(placeWordTile(["a"], ["b"], "missing"), {
    placed: ["a"],
    bank: ["b"],
  });
});

test("Puzzle 02: multi-slot greeting placement, swapping, incorrect orders, and removal", () => {
  const emptyCards: Record<string, string[]> = {
    "card-morning": [],
    "card-hello": [],
  };

  assert.equal(areAllGreetingsSolved(emptyCards, PUZZLE_2.cards), false);

  // Wrong word order on Greeting 01 ("MORNING GOOD") + "HELLO" must NOT solve
  const swapped = {
    "card-morning": ["morning", "good"],
    "card-hello": ["hello"],
  };
  assert.equal(areAllGreetingsSolved(swapped, PUZZLE_2.cards), false);

  // Wrong card placement must NOT solve
  const wrongCards = {
    "card-morning": ["hello", "good"],
    "card-hello": ["morning"],
  };
  assert.equal(areAllGreetingsSolved(wrongCards, PUZZLE_2.cards), false);

  // Full 1-slot replacement returns displaced tile to tray without losing it
  const s1 = placeGreetingTile(
    emptyCards,
    PUZZLE_2.initialTrayOrder,
    "morning",
    "card-hello",
    1,
  );
  assert.deepEqual(s1.cardTiles["card-hello"], ["morning"]);
  const s2 = placeGreetingTile(s1.cardTiles, s1.tray, "hello", "card-hello", 1);
  assert.deepEqual(s2.cardTiles["card-hello"], ["hello"]);
  assert.equal(s2.tray.includes("morning"), true);

  // Returning a placed tile puts it back in tray
  const s3 = removeGreetingTile(s2.cardTiles, s2.tray, "hello");
  assert.deepEqual(s3.cardTiles["card-hello"], []);
  assert.equal(s3.tray.includes("hello"), true);

  // Correct full assembly solves Puzzle 02
  const a1 = placeGreetingTile(
    emptyCards,
    PUZZLE_2.initialTrayOrder,
    "good",
    "card-morning",
    2,
  );
  const a2 = placeGreetingTile(a1.cardTiles, a1.tray, "morning", "card-morning", 2);
  const a3 = placeGreetingTile(a2.cardTiles, a2.tray, "hello", "card-hello", 1);
  assert.deepEqual(a3.tray, []);
  assert.equal(areAllGreetingsSolved(a3.cardTiles, PUZZLE_2.cards), true);
});

test("Puzzle 02 contains NO sender name anywhere", () => {
  const serialized = JSON.stringify({
    cards: PUZZLE_2.cards,
    tiles: PUZZLE_2.tiles,
    reflection: PUZZLE_2.reflection,
    hintText: PUZZLE_2.hintText,
    subtitle: PUZZLE_2.subtitle,
  });
  assert.equal(/\bgab\b/i.test(serialized), false);
});

test("Puzzle 03: three exact fragments, wrong order rejected, solved phrase matches", () => {
  assert.equal(PUZZLE_3.fragments.length, 3);
  assert.deepEqual(
    PUZZLE_3.fragments.map((fragment) => fragment.label),
    ["THANK YOU", "FOR THE", "LITTLE THINGS"],
  );
  assert.equal(isExactSequence(PUZZLE_3.initialOrder, PUZZLE_3.answerOrder), false);

  const hint = getSequenceHint(
    PUZZLE_3.initialOrder,
    PUZZLE_3.answerOrder,
    (id) => PUZZLE_3.fragments.find((f) => f.id === id)?.label ?? id,
  );
  assert.deepEqual(hint, {
    targetIndex: 0,
    expectedId: "thank-you",
    message: 'Look for "THANK YOU" — it belongs in the 1st spot.',
  });

  const assembled = `${PUZZLE_3.answerOrder
    .map((id) => PUZZLE_3.fragments.find((f) => f.id === id)?.label ?? "")
    .join(" ")}.`;
  assert.equal(assembled, PUZZLE_3.completedPhrase);
  assert.equal(assembled, "THANK YOU FOR THE LITTLE THINGS.");
});
