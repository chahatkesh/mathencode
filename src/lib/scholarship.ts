import type { CoursePricing } from "~/lib/course-pricing";

export type ScholarshipOffer = {
  courseTitle: string;
  courseHref: string;
  startLabel: string | null;
  pricing: CoursePricing | null;
};

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? "";
}

export function scholarshipTier(percentage: number) {
  if (percentage >= 85) return "merit" as const;
  if (percentage >= 75) return "partial" as const;
  return "session" as const;
}

function correctRange(from: number, to: number) {
  if (to < from) return "";
  if (from === to) return `${from} correct`;
  return `${from}–${to} correct`;
}

export function scholarshipBands(total: number) {
  const count = Math.max(0, total);
  const merit = Math.ceil(count * 0.85);
  const partial = Math.ceil(count * 0.75);
  return {
    merit: correctRange(merit, count),
    partial: correctRange(partial, Math.max(partial, merit - 1)),
  };
}

export function readinessNote(percentage: number, courseTitle: string) {
  const course = courseTitle ? ` for ${courseTitle}` : "";
  if (percentage >= 85) {
    return `This score unlocks the 25% merit scholarship${course}. The parent session is where we go through the plan.`;
  }
  if (percentage >= 75) {
    return `This score unlocks a 10% scholarship${course}. The parent session is where we go through the plan.`;
  }
  return "Finishing unlocks a free parent session and a demo class. We will use this result to plan what to work on.";
}
