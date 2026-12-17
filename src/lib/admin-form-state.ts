import { isCalendarDate } from "~/lib/course-format";
import type { CourseCategory } from "~/types";
import {
  emptyPricingDraft,
  type CoursePricingDraft,
} from "~/lib/course-pricing";

export const MAX_COURSE_TOPICS = 40;
export const MAX_TEST_QUESTIONS = 80;
export const MAX_QUESTION_BANK = 200;
export const MAX_TEST_INSTRUCTIONS = 12;
export const MAX_INSTRUCTION_LENGTH = 280;

export type CourseDraft = {
  title: string;
  description: string;
  startDate: string;
  topics: string[];
  category?: CourseCategory | "" | null;
  enrolling?: boolean;
  pricing?: CoursePricingDraft;
};

export function storedCourseCategory(
  value: string | null | undefined,
): CourseCategory | null {
  return value === "AP" || value === "SAT" ? value : null;
}

export type TestQuestionDraft = {
  code?: string;
  topic?: string;
  difficulty?: string;
  prompt: string;
  options: readonly string[];
  correctIndex: number;
  explanation: string;
};

export type TestPaperDraft = {
  topic: string;
  difficulty: string;
  count: number;
};

export type TestDraft = {
  title: string;
  instructions: readonly string[];
  timeLimitMinutes: string;
  questionsPerAttempt: string;
  paper?: readonly TestPaperDraft[];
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
  if (!listPrice && !foundingPrice) return null;
  return {
    listPrice,
    foundingPrice,
  };
}

export function courseSnapshot(draft: CourseDraft) {
  return JSON.stringify({
    title: draft.title.trim(),
    description: draft.description.trim(),
    startDate: draft.startDate.trim(),
    topics: draft.topics.map((topic) => topic.trim()).filter(Boolean),
    category: storedCourseCategory(draft.category),
    enrolling: draft.enrolling === true,
    pricing: normalizedCoursePricing(draft),
  });
}

export function courseSaveBlocked(draft: CourseDraft) {
  if (!draft.title.trim()) return "Course name is required.";
  if (!draft.description.trim()) return "Description is required.";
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
  return "";
}

export function testSnapshot(draft: TestDraft) {
  return JSON.stringify({
    title: draft.title.trim(),
    instructions: draft.instructions
      .map((instruction) => instruction.trim())
      .filter(Boolean),
    timeLimitMinutes: normalizeWholeNumber(draft.timeLimitMinutes),
    questionsPerAttempt: normalizeWholeNumber(draft.questionsPerAttempt),
    paper: [...(draft.paper ?? [])]
      .map((slot) => ({
        topic: slot.topic.trim(),
        difficulty: slot.difficulty.trim(),
        count: slot.count,
      }))
      .filter((slot) => slot.topic && slot.count > 0)
      .sort(
        (left, right) =>
          left.topic.localeCompare(right.topic) ||
          left.difficulty.localeCompare(right.difficulty) ||
          left.count - right.count,
      ),
    published: draft.published,
    questions: draft.questions.map((question) => ({
      code: question.code?.trim() ?? "",
      topic: question.topic?.trim() ?? "",
      difficulty: question.difficulty?.trim() ?? "",
      prompt: question.prompt.trim(),
      options: question.options.map((option) => option.trim()),
      correctIndex: question.correctIndex,
      explanation: question.explanation.trim(),
    })),
  });
}

export function testDraftSaveBlocked(
  draft: Pick<TestDraft, "title" | "timeLimitMinutes" | "questionsPerAttempt">,
) {
  if (!draft.title.trim()) return "Enter a test title to save.";
  const minutes = normalizeWholeNumber(draft.timeLimitMinutes);
  if (!/^\d+$/.test(minutes))
    return "Set a time limit between 1 and 180 minutes to save.";
  const value = Number(minutes);
  if (value < 1 || value > 180)
    return "Set a time limit between 1 and 180 minutes to save.";
  const asked = normalizeWholeNumber(draft.questionsPerAttempt);
  if (!/^\d+$/.test(asked))
    return `Set how many questions each student answers, from 1 to ${MAX_TEST_QUESTIONS}, to save.`;
  const count = Number(asked);
  if (count < 1 || count > MAX_TEST_QUESTIONS)
    return `Set how many questions each student answers, from 1 to ${MAX_TEST_QUESTIONS}, to save.`;
  return "";
}
