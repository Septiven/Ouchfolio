export type Mood = "phew" | "meh" | "ouch" | "cry" | "wail";

export const MOOD_WORDS: Record<Mood, string> = {
  phew: "Phew!",
  meh: "Meh.",
  ouch: "Ouch.",
  cry: "OUCH!",
  wail: "OOOUCH!",
};

/** The more each dollar grew, the more it hurts to have missed it. */
export function moodFor(multiple: number): Mood {
  if (multiple < 1) return "phew";
  if (multiple < 1.5) return "meh";
  if (multiple < 3) return "ouch";
  if (multiple < 12) return "cry";
  return "wail";
}
