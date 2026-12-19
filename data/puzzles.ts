export interface WordTileItem {
  id: string;
  label: string;
  tiltDeg: number;
}

export interface WordPuzzleConfig {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  tiles: readonly WordTileItem[];
  initialOrder: readonly string[];
  answerOrder: readonly string[];
  completedSentence: string;
  completionTitle: string;
  hintText: string;
  instruction: string;
}

export interface GreetingCardConfig {
  id: string;
  eyebrow: string;
  title: string;
  answerOrder: readonly string[];
  completedText: string;
  theme: "morning" | "hello";
}

export interface GreetingWordTile {
  id: string;
  label: string;
  tiltDeg: number;
}

export interface GreetingMatchPuzzleConfig {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  instruction: string;
  hintText: string;
  cards: readonly GreetingCardConfig[];
  tiles: readonly GreetingWordTile[];
  initialTrayOrder: readonly string[];
  reflection: string;
}

export interface LetterFragmentItem {
  id: string;
  label: string;
}

export interface LetterSequencePuzzleConfig {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  instruction: string;
  fragments: readonly LetterFragmentItem[];
  initialOrder: readonly string[];
  answerOrder: readonly string[];
  completedPhrase: string;
  completionHeadline: string;
  completionSubtext: string;
  readLetterButtonLabel: string;
}

export const PUZZLE_1: WordPuzzleConfig = {
  id: "puzzle-1-word-order",
  eyebrow: "Puzzle 01 of 03",
  title: "Some Things Take Time",
  subtitle: "Arrange the words to open things up — no timer, no pressure.",
  instruction:
    "Tap words in order to place them, or press and drag tiles to arrange.",
  tiles: [
    { id: "some", label: "SOME", tiltDeg: -1.4 },
    { id: "things", label: "THINGS", tiltDeg: 1.1 },
    { id: "are", label: "ARE", tiltDeg: -0.9 },
    { id: "worth", label: "WORTH", tiltDeg: 1.4 },
    { id: "saying", label: "SAYING", tiltDeg: -1.2 },
    { id: "even", label: "EVEN", tiltDeg: 0.8 },
    { id: "late", label: "LATE", tiltDeg: -1.0 },
  ],
  initialOrder: ["worth", "even", "some", "late", "are", "saying", "things"],
  answerOrder: ["some", "things", "are", "worth", "saying", "even", "late"],
  completedSentence: "Some things are worth saying, even late.",
  completionTitle: "Well, that wasn't so difficult, was it? HAHAHA.",
  hintText: "It begins with 'Some things...' and ends with '...even late.'",
};

export const PUZZLE_2: GreetingMatchPuzzleConfig = {
  id: "puzzle-2-the-little-greetings",
  eyebrow: "Puzzle 02 of 03",
  title: "The Little Greetings",
  subtitle:
    "Match the scattered words onto the two cards to form two simple greetings.",
  instruction:
    "Tap a word tile then tap a greeting card — or press and drag words onto each card.",
  hintText:
    "Card 01 takes two words ('GOOD' then 'MORNING'), and Card 02 takes one ('HELLO').",
  cards: [
    {
      id: "card-morning",
      eyebrow: "Greeting 01",
      title: "Start of the day",
      answerOrder: ["good", "morning"],
      completedText: "GOOD MORNING",
      theme: "morning",
    },
    {
      id: "card-hello",
      eyebrow: "Greeting 02",
      title: "Passing by",
      answerOrder: ["hello"],
      completedText: "HELLO",
      theme: "hello",
    },
  ],
  tiles: [
    { id: "good", label: "GOOD", tiltDeg: -1.2 },
    { id: "morning", label: "MORNING", tiltDeg: 1.3 },
    { id: "hello", label: "HELLO", tiltDeg: -0.9 },
  ],
  initialTrayOrder: ["morning", "hello", "good"],
  reflection:
    "Funny how something as simple as a greeting can make someone feel remembered. You probably didn't think much of it, but I genuinely appreciated those little moments.",
};

export const PUZZLE_3: LetterSequencePuzzleConfig = {
  id: "puzzle-3-letter-fragments",
  eyebrow: "Puzzle 03 of 03",
  title: "Putting It Together",
  subtitle: "Arrange the three letter fragments in the right sequence.",
  instruction:
    "Tap the up and down arrows — or drag the left handle — to arrange the three fragments in order.",
  fragments: [
    { id: "thank-you", label: "THANK YOU" },
    { id: "for-the", label: "FOR THE" },
    { id: "little-things", label: "LITTLE THINGS" },
  ],
  initialOrder: ["for-the", "little-things", "thank-you"],
  answerOrder: ["thank-you", "for-the", "little-things"],
  completedPhrase: "THANK YOU FOR THE LITTLE THINGS.",
  completionHeadline: "Congratulations! You've put all the pieces together.",
  completionSubtext: "Now, here's something I've been wanting to share with you.",
  readLetterButtonLabel: "Read the letter",
};
