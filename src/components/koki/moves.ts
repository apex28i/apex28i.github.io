/** Koki's moves: the dances and a few favourites. Each one is a combination of building blocks defined in koki.css:
    b  = body motion, hd = head motion, a = arms, face = expression, fx = floating effect,
    hat / wear / hold / neck = props for the length of the move. ms = how long it lasts. */
export type Face =
  | "idle" | "happy" | "laugh" | "love" | "wow" | "think" | "sleep" | "sad" | "dizzy" | "cool"
  | "star" | "angry" | "bored" | "sleepy" | "blep" | "wink" | "shy";

export type Move = {
  en: string; ar: string; ms: number;
  b?: string; hd?: string; a?: string; face?: Face; fx?: string;
  hat?: string; wear?: string; hold?: string; neck?: string;
  idle?: boolean; // gentle enough to play on its own while nobody is interacting
};

const m = (en: string, ar: string, ms: number, o: Omit<Move, "en" | "ar" | "ms">): Move => ({ en, ar, ms, ...o });

export const MOVES: Move[] = [
  m("Hello wave", "تلويحة سلام", 1900, { a: "wave", face: "happy", idle: true }),
  m("Jump for joy", "قفزة فرح", 1000, { b: "jump", a: "cheer", face: "happy", fx: "stars" }),
  m("Backflip", "شقلبة خلفية", 950, { b: "flip", face: "happy" }),
  m("Spin", "دوران", 900, { b: "spin", face: "happy" }),
  m("Disco", "ديسكو", 2800, { b: "groove", a: "swing", hd: "bobble", face: "cool", wear: "shades", fx: "notes" }),
  m("Moonwalk", "مشية القمر", 2700, { b: "moon", face: "cool", hat: "top", fx: "notes" }),
  m("Robot dance", "رقصة الروبوت", 2400, { a: "robot", hd: "bobble", face: "idle" }),
  m("Y-M-C-A", "واي إم سي إيه", 2400, { a: "ymca", hat: "party", face: "happy", fx: "notes" }),
  m("Big hug", "حضن كبير", 1800, { a: "hug", face: "love", fx: "hearts" }),
  m("Karaoke", "كاريوكي", 2400, { hold: "mic", b: "groove", face: "laugh", fx: "notes" }),
  m("Champion", "البطل", 2000, { hold: "trophy", a: "cheer", hat: "crown", face: "star", fx: "confetti" }),
  m("Party time", "وقت الحفلة", 2200, { hat: "party", b: "bounce", a: "cheer", face: "laugh", fx: "confetti" }),
  m("DJ Koki", "دي جي كوكي", 2400, { hat: "phones", hd: "nod", a: "conduct", face: "cool", fx: "notes" }),
  m("In love", "واقع بالحب", 2000, { b: "sway", face: "love", fx: "hearts" }),
  m("Groove", "غروف", 2700, { b: "groove", a: "swing", face: "happy", fx: "notes", idle: true }),
  m("Swing dance", "رقصة سوينغ", 2400, { b: "swing", a: "swing", face: "happy", fx: "notes" }),
  m("Grand finale", "الختام الكبير", 1500, { b: "flip", a: "cheer", hat: "crown", face: "star", fx: "confetti" }),
];

/** Named moves the engine reaches for directly. */
export const MOVE = Object.fromEntries(MOVES.map((x, i) => [x.en, i])) as Record<string, number>;
