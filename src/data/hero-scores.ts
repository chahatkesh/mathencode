/**
 * Score awards on the home hero.
 *
 * No individual AP result is published anywhere else on the site, so these
 * four awards are stand-ins: a first name, an exam, and an integer score,
 * and none of the names from the video or written stories. Replace `name`,
 * `exam`, and `score` here when four confirmed results are ready. Do not
 * copy them into titles, meta descriptions, or structured data.
 */

export type HeroScore = {
  name: string;
  exam: string;
  score: 4 | 5;
};

export const heroScores: readonly HeroScore[] = [
  { name: "Anika", exam: "AP Precalculus", score: 5 },
  { name: "Rohan", exam: "AP Calculus AB", score: 5 },
  { name: "Maya", exam: "AP Calculus BC", score: 5 },
  { name: "Elias", exam: "AP Calculus AB", score: 4 },
];
