import { z } from "zod/v4";
import { findCountryByName } from "~/data/countries";
import {
  MAX_INSTRUCTION_LENGTH,
  MAX_QUESTION_BANK,
  MAX_TEST_INSTRUCTIONS,
  MAX_TEST_QUESTIONS,
} from "~/lib/admin-form-state";
import {
  isDifficulty,
  isTopic,
  paperSize,
  poolGap,
  resolvePaper,
} from "~/lib/test-paper";
import { isCalendarDate } from "~/lib/course-format";
import { mentorshipRequestIssues } from "~/lib/mentorship-request";

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, "Username is required")
    .max(100, "Username too long"),
  password: z
    .string()
    .min(1, "Password is required")
    .max(200, "Password too long"),
});

export const waitlistSchema = z.object({
  courseSlug: z.string().trim().min(1, "Choose a course").max(80),
  name: z.string().trim().min(2, "Enter your name").max(200),
  email: z.string().trim().email("Enter a valid email").max(200),
  contactNumber: z.string().trim().min(1, "Enter a phone number").max(40),
  countryCode: z
    .string()
    .trim()
    .regex(/^\+\d{1,4}$/, "Select your country"),
  country: z.string().trim().min(1, "Select your country").max(80),
  timezone: z.string().trim().min(1, "Select your timezone").max(80),
  preferredTime: z
    .string()
    .trim()
    .min(2, "Tell us a preferred class time")
    .max(300, "Keep this to 300 characters"),
});

export const contactFormSchema = z.object({
  name: z.string().trim().min(1, "All fields are required").max(200),
  email: z.string().trim().email("A valid email is required").max(200),
  contactNumber: z.string().trim().min(1, "All fields are required").max(40),
  countryCode: z.string().trim().max(8).optional(),
  message: z.string().trim().min(1, "All fields are required").max(5000),
});

export const mentorshipRequestSchema = z
  .object({
    name: z.string().trim().max(200),
    email: z.string().trim().max(200),
    subjects: z.array(z.string().trim().max(40)).max(9).default([]),
    grade: z.string().trim().max(80),
    goals: z.string().trim().max(2000).default(""),
    availability: z.string().trim().max(200).default(""),
    expectations: z.string().trim().max(2000).default(""),
    contactNumber: z.string().trim().max(40).default(""),
    timezone: z.string().trim().max(80),
    sourceCourse: z.string().trim().max(200).optional().default(""),
  })
  .superRefine((data, ctx) => {
    const issues = mentorshipRequestIssues(data);
    for (const [path, message] of Object.entries(issues)) {
      if (!message) continue;
      ctx.addIssue({ code: "custom", path: [path], message });
    }
  });

export type MentorshipRequestInput = z.infer<typeof mentorshipRequestSchema>;

export function mentorshipMessage(
  input: Pick<
    MentorshipRequestInput,
    | "subjects"
    | "grade"
    | "goals"
    | "availability"
    | "expectations"
    | "timezone"
    | "sourceCourse"
  >,
) {
  const subjects = input.subjects.length
    ? input.subjects.join(", ")
    : "Not picked";
  const lines = [
    "One-on-one class request",
    "",
    `Subjects: ${subjects}`,
    `Grade or level: ${input.grade.trim()}`,
  ];
  const goals = input.goals.trim();
  if (goals) lines.push("", "What they want help with:", goals);
  const availability = input.availability.trim();
  lines.push("", `Good days and times: ${availability || "Not given"}`);
  const expectations = input.expectations.trim();
  if (expectations) lines.push("", "What they are hoping for:", expectations);
  lines.push("", `Timezone: ${input.timezone.trim().replaceAll("_", " ")}`);
  const source = input.sourceCourse.replace(/\s+/g, " ").trim();
  if (source) lines.push("", `Looking at: ${source}`);
  return lines.join("\n");
}

export const tutorApplicationSchema = z.object({
  name: z.string().trim().min(1, "All fields are required").max(200),
  email: z.string().trim().email("A valid email is required").max(200),
  contactNumber: z.string().trim().min(1, "All fields are required").max(40),
  subject: z.string().trim().min(1, "All fields are required").max(200),
  message: z.string().trim().min(1, "All fields are required").max(5000),
});

export const applicationStatusSchema = z.object({
  status: z.enum([
    "pending",
    "reviewing",
    "interviewed",
    "accepted",
    "rejected",
  ]),
});

export const TUTOR_STATUSES = applicationStatusSchema.shape.status.options;

const courseTopicSchema = z
  .string()
  .trim()
  .min(1, "Topic cannot be empty")
  .max(200, "A topic cannot be longer than 200 characters");

const courseStartDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid start date")
  .refine(isCalendarDate, "Enter a valid start date");

const dollars = z
  .number()
  .int("Prices must be whole dollar amounts")
  .min(1, "Enter a price of at least $1")
  .max(10000, "A price cannot be more than $10,000");

export const coursePricingSchema = z
  .object({
    listPrice: dollars,
    foundingPrice: dollars,
  })
  .refine((pricing) => pricing.foundingPrice <= pricing.listPrice, {
    message: "Founding price cannot be higher than the list price",
    path: ["foundingPrice"],
  });

export const courseInputSchema = z.object({
  title: z.string().trim().min(1, "Course name is required").max(200),
  description: z
    .string()
    .trim()
    .min(1, "Description is required")
    .max(300, "Description cannot be longer than 300 characters"),
  startDate: courseStartDateSchema.nullable(),
  topics: z
    .array(courseTopicSchema)
    .max(40, "A course can have at most 40 topics"),
  category: z.enum(["AP", "SAT"]).nullable(),
  enrolling: z.boolean(),
  pricing: coursePricingSchema.nullable(),
});

export const testQuestionInputSchema = z.object({
  id: z.string().trim().max(40).optional(),
  code: z.string().trim().max(20).optional().default(""),
  topic: z.string().trim().max(80).optional().default(""),
  difficulty: z.string().trim().max(20).optional().default(""),
  prompt: z.string().trim().max(2000),
  options: z
    .array(z.string().trim().max(500))
    .length(4, "Each question needs four options"),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().trim().max(2000).optional().default(""),
});

export const testInputSchema = z.object({
  title: z.string().trim().min(1, "Test title is required").max(200),
  instructions: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Enter an instruction or remove the blank point")
        .max(
          MAX_INSTRUCTION_LENGTH,
          `An instruction cannot be longer than ${MAX_INSTRUCTION_LENGTH} characters`,
        ),
    )
    .max(
      MAX_TEST_INSTRUCTIONS,
      `A test can have at most ${MAX_TEST_INSTRUCTIONS} instructions`,
    )
    .optional()
    .default([]),
  timeLimitMinutes: z
    .number()
    .int("Time limit must be a whole number of minutes")
    .min(1, "Set a time limit of at least 1 minute")
    .max(180, "Time limit cannot be more than 180 minutes"),
  questionsPerAttempt: z
    .number()
    .int("Question count must be a whole number")
    .min(1, "Set how many questions each student answers")
    .max(
      MAX_TEST_QUESTIONS,
      `Each student can be asked at most ${MAX_TEST_QUESTIONS} questions`,
    ),
  published: z.boolean(),
  paper: z
    .array(
      z.object({
        topic: z.string().trim().min(1).max(80),
        difficulty: z.enum(["Easy", "Medium", "Hard"]),
        count: z.number().int().min(1).max(40),
      }),
    )
    .max(40),
  questions: z.array(testQuestionInputSchema).max(MAX_QUESTION_BANK),
});

export const testPublishSchema = z.object({
  published: z.boolean(),
});

export type CourseInput = z.infer<typeof courseInputSchema>;
export type TestInput = z.infer<typeof testInputSchema>;

export function publishBlockReason(input: {
  title: string;
  timeLimitMinutes?: number | null;
  questionsPerAttempt?: number | null;
  paper?: unknown;
  questions: Array<{
    code?: string;
    topic?: string;
    difficulty?: string;
    prompt: string;
    options: string[];
    correctIndex: number;
  }>;
}) {
  if (!input.title.trim()) return "Test title is required";
  if (
    !Number.isInteger(input.timeLimitMinutes) ||
    (input.timeLimitMinutes ?? 0) < 1 ||
    (input.timeLimitMinutes ?? 0) > 180
  ) {
    return "Set a time limit between 1 and 180 minutes";
  }
  if (
    !Number.isInteger(input.questionsPerAttempt) ||
    (input.questionsPerAttempt ?? 0) < 1 ||
    (input.questionsPerAttempt ?? 0) > MAX_TEST_QUESTIONS
  ) {
    return `Set how many questions each student answers, from 1 to ${MAX_TEST_QUESTIONS}`;
  }
  if (input.questions.length === 0) {
    return "Add at least one question before publishing";
  }
  const plan = resolvePaper(input.paper);
  const size = paperSize(plan);
  if (size < 1 || size > MAX_TEST_QUESTIONS) {
    return `Draw between 1 and ${MAX_TEST_QUESTIONS} questions on the paper.`;
  }
  if (input.questionsPerAttempt !== size) {
    return `The paper draws ${size} questions. Save the paper format again.`;
  }

  const codes = new Set<string>();
  for (const [index, question] of input.questions.entries()) {
    const label = `Question ${index + 1}`;
    const code = question.code?.trim() ?? "";
    if (
      !code ||
      !isTopic(question.topic) ||
      !isDifficulty(question.difficulty)
    ) {
      return `${label} needs an ID, a topic, and a difficulty.`;
    }
    if (codes.has(code)) return `${label} repeats the ID ${code}.`;
    codes.add(code);
    if (!question.prompt.trim()) return `${label} needs question text`;
    if (
      question.options.length !== 4 ||
      question.options.some((option) => !option.trim())
    ) {
      return `${label} needs four answer options`;
    }
    if (
      !Number.isInteger(question.correctIndex) ||
      question.correctIndex < 0 ||
      question.correctIndex > 3
    ) {
      return `${label} needs one correct answer`;
    }
  }

  return poolGap(input.questions, plan);
}

const diagnosticAttemptTokenSchema = z
  .string()
  .trim()
  .regex(
    /^[a-f0-9]{64}$/,
    "This attempt is no longer valid. Start the test again.",
  );

const diagnosticAnswerSchema = z.object({
  questionId: z.string().trim().min(1).max(40),
  selectedIndex: z.number().int().min(0).max(3).nullable(),
});

export const diagnosticStartSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(200),
});

export const diagnosticScoreSchema = z.object({
  attemptToken: diagnosticAttemptTokenSchema,
  answers: z.array(diagnosticAnswerSchema).max(80),
});

export const diagnosticSubmitSchema = z.object({
  attemptToken: diagnosticAttemptTokenSchema,
  studentName: z.string().trim().min(1, "Enter your full name").max(200),
  email: z.string().trim().email("Enter a valid email").max(200),
  country: z.string().trim().min(1, "Select your country").max(80),
  countryCode: z
    .string()
    .trim()
    .regex(/^\+\d{1,4}$/, "Select a valid country code"),
  contactNumber: z.string().trim().min(1, "Contact number is required").max(24),
});

export type DiagnosticScoreInput = z.infer<typeof diagnosticScoreSchema>;
export type DiagnosticSubmitInput = z.infer<typeof diagnosticSubmitSchema>;

export function normalizeStudentName(name: string) {
  return name.trim().replace(/\s+/g, " ");
}

export function studentContactError(input: {
  studentName: string;
  country: string;
  countryCode: string;
  contactNumber: string;
  email?: string;
}) {
  const name = normalizeStudentName(input.studentName);
  if (!/^\p{L}[\p{L}\s.'-]{1,199}$/u.test(name)) {
    return "Enter your full name";
  }

  if (input.email !== undefined) {
    const email = input.email.trim();
    if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "Enter a valid email";
    }
  }

  const country = findCountryByName(input.country.trim());
  if (!country || country.code !== input.countryCode.trim()) {
    return "Select your country";
  }

  const digits = input.contactNumber.replace(/\D/g, "");
  const codeDigits = country.code.replace(/\D/g, "");
  if (
    digits.length < 6 ||
    digits.length > 14 ||
    codeDigits.length + digits.length > 15
  ) {
    return "Enter a valid contact number";
  }

  return null;
}

export function formatContactNumber(
  countryCode: string,
  contactNumber: string,
) {
  return `${countryCode} ${contactNumber.replace(/\D/g, "")}`;
}
