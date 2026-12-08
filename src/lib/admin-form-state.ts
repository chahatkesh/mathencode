import { isCalendarDate } from "~/lib/course-format";
import {
  cleanLines,
  emptyPricingDraft,
  type CoursePricingDraft,
} from "~/lib/course-pricing";

export const MAX_COURSE_TOPICS = 40;
export const MAX_TEST_QUESTIONS = 80;
export const MAX_TEST_INSTRUCTIONS = 12;
export const MAX_INSTRUCTION_LENGTH = 280;

export type CourseDraft = {
  title: string;
  description: string;
  startDate: string;
  batchSize: string;
  topics: string[];
  enrolling?: boolean;
  pricing?: CoursePricingDraft;
};

export type TestQuestionDraft = {
  prompt: string;
  options: readonly string[];
  correctIndex: number;
  explanation: string;
};

export type TestDraft = {
  title: string;
  instructions: readonly string[];
  timeLimitMinutes: string;
  published: boolean;
  questions: readonly TestQuestionDraft[];
};

/** Whole numbers keep a stable form so "05" matches a saved value of "5". */
export function normalizeWholeNumber(value: string) {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return trimmed;
  return String(Number(trimmed));
}

function whole(value: string) {
  return normalizeWholeNumber(value.trim());
}

export function normalizedCoursePricing(draft: CourseDraft) {
  const pricing = draft.pricing ?? emptyPricingDraft();
  const listPrice = whole(pricing.listPrice);
  const foundingPrice = whole(pricing.foundingPrice);
  const badges = cleanLines(pricing.badges);
  const included = cleanLines(pricing.included);
  const periodLabel = pricing.periodLabel.trim();
  const priceNote = pricing.priceNote.trim();
  if (
    !listPrice &&
    !foundingPrice &&
    !periodLabel &&
    !priceNote &&
    badges.length === 0 &&
    included.length === 0
  ) {
    return null;
  }
  return {
    listPrice,
    foundingPrice,
    instalments: whole(pricing.instalments),
    periodLabel,
    priceNote,
    foundingSeats: whole(pricing.foundingSeats),
    badges,
    included,
  };
}

export function courseSnapshot(draft: CourseDraft) {
  return JSON.stringify({
    title: draft.title.trim(),
    description: draft.description.trim(),
    startDate: draft.startDate.trim(),
    batchSize: normalizeWholeNumber(draft.batchSize),
    topics: draft.topics.map((topic) => topic.trim()).filter(Boolean),
    enrolling: draft.enrolling === true,
    pricing: normalizedCoursePricing(draft),
  });
}

export function courseSaveBlocked(draft: CourseDraft) {
  if (!draft.title.trim()) return "Course name is required.";
  if (!draft.description.trim()) return "Description is required.";
  const batch = normalizeWholeNumber(draft.batchSize);
  if (!batch) return "Cohort size is required.";
  if (!/^\d+$/.test(batch))
    return "Cohort size must be a whole number from 1 to 30.";
  const size = Number(batch);
  if (size < 1 || size > 30)
    return "Cohort size must be a whole number from 1 to 30.";
  if (draft.startDate.trim() && !isCalendarDate(draft.startDate.trim()))
    return "Enter a valid start date.";
  const topics = draft.topics.map((topic) => topic.trim()).filter(Boolean);
  if (topics.length > MAX_COURSE_TOPICS)
    return "A course can have at most 40 topics.";
  if (topics.some((topic) => topic.length > 200))
    return "A topic cannot be longer than 200 characters.";

  const pricing = normalizedCoursePricing(draft);
  if (!pricing) return "";
  if (!/^\d+$/.test(pricing.listPrice))
    return "List price must be a whole dollar amount.";
  if (!/^\d+$/.test(pricing.foundingPrice))
    return "Founding price must be a whole dollar amount.";
  const list = Number(pricing.listPrice);
  const founding = Number(pricing.foundingPrice);
  if (list < 1 || list > 10000 || founding < 1 || founding > 10000)
    return "Prices must be between $1 and $10,000.";
  if (founding > list)
    return "Founding price cannot be higher than the list price.";
  if (!/^\d+$/.test(pricing.instalments))
    return "Instalments must be a whole number from 1 to 12.";
  const instalments = Number(pricing.instalments);
  if (instalments < 1 || instalments > 12)
    return "Instalments must be a whole number from 1 to 12.";
  if (!/^\d+$/.test(pricing.foundingSeats))
    return "Founding seats must be a whole number from 1 to 30.";
  const seats = Number(pricing.foundingSeats);
  if (seats < 1 || seats > 30)
    return "Founding seats must be a whole number from 1 to 30.";
  if (!pricing.periodLabel) return "Enter the course period.";
  if (pricing.periodLabel.length > 80)
    return "The course period cannot be longer than 80 characters.";
  if (!pricing.priceNote) return "Enter the price note.";
  if (pricing.priceNote.length > 40)
    return "The price note cannot be longer than 40 characters.";
  if (pricing.badges.length > 4)
    return "A course can have at most 4 price badges.";
  if (pricing.badges.some((badge) => badge.length > 40))
    return "A badge cannot be longer than 40 characters.";
  if (pricing.included.length > 8)
    return "A course can list at most 8 included items.";
  if (pricing.included.some((item) => item.length > 140))
    return "An included item cannot be longer than 140 characters.";
  return "";
}

export function testSnapshot(draft: TestDraft) {
  return JSON.stringify({
    title: draft.title.trim(),
    instructions: draft.instructions
      .map((instruction) => instruction.trim())
      .filter(Boolean),
    timeLimitMinutes: normalizeWholeNumber(draft.timeLimitMinutes),
    published: draft.published,
    questions: draft.questions.map((question) => ({
      prompt: question.prompt.trim(),
      options: question.options.map((option) => option.trim()),
      correctIndex: question.correctIndex,
      explanation: question.explanation.trim(),
    })),
  });
}

export function testDraftSaveBlocked(
  draft: Pick<TestDraft, "title" | "timeLimitMinutes">,
) {
  if (!draft.title.trim()) return "Enter a test title to save.";
  const minutes = normalizeWholeNumber(draft.timeLimitMinutes);
  if (!/^\d+$/.test(minutes))
    return "Set a time limit between 1 and 180 minutes to save.";
  const value = Number(minutes);
  if (value < 1 || value > 180)
    return "Set a time limit between 1 and 180 minutes to save.";
  return "";
}
