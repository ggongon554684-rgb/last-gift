export interface StageMeta {
  id: 1 | 2 | 3 | 4 | 5;
  numeral: string;
  label: string;
  shortLabel: string;
}

export const STAGE_META: readonly StageMeta[] = [
  { id: 1, numeral: "I", label: "Opening", shortLabel: "Opening" },
  { id: 2, numeral: "II", label: "Puzzle 1", shortLabel: "Puzzle 1" },
  { id: 3, numeral: "III", label: "Puzzle 2", shortLabel: "Puzzle 2" },
  { id: 4, numeral: "IV", label: "Puzzle 3", shortLabel: "Puzzle 3" },
  { id: 5, numeral: "V", label: "The Letter", shortLabel: "Letter" },
] as const;

export type LetterBlockKind =
  | "greeting"
  | "body"
  | "aside"
  | "transition"
  | "closing";

export interface LetterBlock {
  id: string;
  kind: LetterBlockKind;
  text: string;
  highlight?: string;
}

export interface LetterPostscript {
  heading: string;
  paragraphs: readonly string[];
  closingQuestion: string;
}

export interface LetterConfig {
  siteTitle: string;
  siteDescription: string;
  eyebrow: string;
  annotation: string;
  title: string;
  subtitle: string;
  openButtonLabel: string;
  skipIntroLabel: string;
  mainBlocks: readonly LetterBlock[];
  postscript: LetterPostscript;
}

/**
 * Centralized editable letter content.
 * Edit the strings below to adjust the cover, metadata teaser, or final letter.
 */
export const LETTER_CONFIG: LetterConfig = {
  siteTitle: "A Few Words, Long Overdue.",
  siteDescription:
    "Some things take a little longer to put into words. A small interactive note, meant to be opened at your own pace.",
  eyebrow: "A personal note",
  annotation: "kept quiet for a while",
  title: "A Few Words, Long Overdue.",
  subtitle: "Some things take a little longer to put into words.",
  openButtonLabel: "Open the letter",
  skipIntroLabel: "Skip puzzles & read the letter",
  mainBlocks: [
    {
      id: "greeting",
      kind: "greeting",
      text: "HI NICCC! IT'S BEEN A WHILE. I HOPE YOU'VE BEEN DOING WELL!",
    },
    {
      id: "intro",
      kind: "body",
      text: "Medyo random ni siya, but there's something I've been wanting to tell you.",
    },
    {
      id: "long-overdue",
      kind: "body",
      text: 'Well, for more than a year, abi jud nako nga, "Maybe some things are best left unsaid, kay dugay na kaayo." I kept wondering whether it would be strange to bring them up after all this time. But eventually, I realized there\'s really nothing wrong with expressing gratitude to someone for the little things they\'ve done, even if it comes a little late. Medyo late na jud siya, sorry poooo HAHAHAHA!',
      highlight:
        "expressing gratitude to someone for the little things they've done, even if it comes a little late",
    },
    {
      id: "appreciation",
      kind: "body",
      text: "Anyway, looking back, there were things about you that I genuinely appreciated. I always liked how reserved you could be, but at the same time, I could see how much you valued and treasured the people around you. I noticed it in the way you were with your friends, you know what I mean? I found that quite nice about you.",
    },
    {
      id: "greetings",
      kind: "body",
      text: 'Still, I really liked those little greetings whenever we\'d cross paths. The simple "Hi, Gab" or "Morning, Gab." Those were some of the things that made me fond of you, not romantically, but simply as a person. I genuinely appreciated that.',
      highlight: '"Hi, Gab" or "Morning, Gab."',
    },
    {
      id: "bisaya-aside",
      kind: "aside",
      text: "SORRY UG PUROS RA NI ENGLISH HAHAHAHA! Di na jud ko kabalo mo-Bisaya, ambot, puro na lang programming languages.",
    },
    {
      id: "transition",
      kind: "transition",
      text: "Anyway, going back...",
    },
    {
      id: "creativity",
      kind: "body",
      text: "I also remember noticing your interest in arts, posters, music, and other creative things. I particularly admired how open you were to ideas and different ways of expressing yourself. I guess I still have a soft spot for that kind of creativity. I might not always understand your perspective, but I found the way you approached things genuinely interesting.",
      highlight: "arts, posters, music, and other creative things",
    },
    {
      id: "wishes",
      kind: "body",
      text: "I know I only got to see a small part of who you are, but I hope you continue to recognize the good qualities you have. Keep creating, exploring new ideas, and pursuing the things that genuinely make you happy. I hope you get to achieve the version of yourself you've always dreamed of.",
      highlight: "achieve the version of yourself you've always dreamed of",
    },
    {
      id: "wrap",
      kind: "body",
      text: "Anyway, I just wanted to finally put these thoughts into words because I realized I never really got the chance to express them.",
    },
    {
      id: "closing",
      kind: "closing",
      text: "I hope things are going well on your end. Take care, Niccc!",
    },
  ],
  postscript: {
    heading: "BTWWW HAHAHAHA!",
    paragraphs: [
      "Never thought mahuman nako ni siya by early December.",
      "This actually started as a little hobby. Mga rants nako sa work ug skwelahan, pati sa mga professors HAHAHAHAHA!",
      "And I thought, since I've been reading my thoughts out loud, I'd like to share this one with you.",
      "Promise, wa jud nako gituyo nga maabot ni og December. I didn't even consider nga maabot ni diri nga point.",
    ],
    closingQuestion: "AND BTW, NAKUHA NA NIMO IMONG PAHALIPAY SA EBSU? HAHAHA",
  },
};
