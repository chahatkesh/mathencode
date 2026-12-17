import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import {
  applyOptionOrder,
  drawPaper,
  isOptionOrder,
  poolGap,
  resolvePaper,
  shuffleOptionOrder,
} from "~/lib/test-paper";
import mongoose from "mongoose";
import { cache } from "react";
import {
  evaluateDiagnostic,
  isReadyTest,
  servedQuestionCount,
  type EvalAnswer,
} from "~/lib/diagnostic-eval";
import { ensureDb } from "~/lib/mongodb";
import { toObjectId } from "~/lib/object-id";
import { RequestError } from "~/lib/request-error";
import {
  diagnosticScoreSchema,
  diagnosticSubmitSchema,
  formatContactNumber,
  normalizeStudentName,
  publishBlockReason,
  studentContactError,
  type DiagnosticSubmitInput,
  type TestInput,
} from "~/lib/validations";
import { findCountryByName } from "~/data/countries";
import DiagnosticAttempt from "~/models/diagnostic-attempt";
import DiagnosticSubmission from "~/models/diagnostic-submission";
import DiagnosticTest from "~/models/diagnostic-test";
import type {
  AdminTestCourseSummary,
  AdminTestListItem,
  DiagnosticReport,
  DiagnosticResult,
  DiagnosticSubmissionDetail,
  DiagnosticSubmissionSummary,
  DiagnosticTestAdmin,
  DiagnosticTestPublic,
} from "~/types";
import { revalidatePublicCatalog } from "~/lib/catalog-cache";
import { instructionPoints } from "~/lib/instruction-points";

const ATTEMPT_TTL_MS = 24 * 60 * 60 * 1000;
export const COMMON_TEST_KEY = "common";
const COMMON_COURSE_TITLE = "Common test";

const COMMON_ADMIN_COURSE: AdminTestCourseSummary = {
  id: COMMON_TEST_KEY,
  publicId: 0,
  title: "Scholarship Test",
};

function isCommonTestParam(param: string) {
  return param === COMMON_TEST_KEY;
}

type TestLike = {
  _id: { toString(): string };
  scope?: string;
  title: string;
  instructions?: string | string[];
  timeLimitMinutes?: number;
  questionsPerAttempt?: number;
  paper?: unknown;
  published?: boolean;
  questions: Array<{
    _id: { toString(): string };
    code?: string;
    topic?: string;
    difficulty?: string;
    prompt?: string;
    options: string[];
    correctIndex: number;
    explanation?: string;
  }>;
  createdAt?: Date | string;
  updatedAt?: Date | string;
};

type SubmissionLike = {
  _id: { toString(): string };
  scope?: string;
  studentName: string;
  email?: string;
  contactNumber: string;
  country: string;
  countryCode: string;
  courseTitle: string;
  testTitle: string;
  durationSeconds?: number | null;
  timeLimitMinutes?: number | null;
  results: DiagnosticResult;
  questions?: DiagnosticSubmissionDetail["questions"];
  seen?: boolean;
  createdAt?: Date | string;
};

function iso(value?: Date | string) {
  if (!value) return new Date(0).toISOString();
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime())
    ? new Date(0).toISOString()
    : date.toISOString();
}

function readIndex(value: unknown) {
  return typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 3
    ? value
    : null;
}

function toPublicQuestion(question: TestLike["questions"][number]) {
  return {
    id: question._id.toString(),
    prompt: question.prompt ?? "",
    options: [...question.options],
  };
}

function toPublicTest(
  test: TestLike,
  extras?: {
    questions?: TestLike["questions"];
    questionCount?: number;
    sampleQuestion?: TestLike["questions"][number] | null;
  },
): DiagnosticTestPublic {
  const questions = extras?.questions ?? test.questions;
  const sample = extras?.sampleQuestion;
  return {
    id: test._id.toString(),
    title: test.title,
    instructions: instructionPoints(test.instructions),
    timeLimitMinutes: test.timeLimitMinutes ?? 0,
    questionCount: extras?.questionCount ?? questions.length,
    sampleQuestion: sample ? toPublicQuestion(sample) : null,
    questions: questions.map(toPublicQuestion),
  };
}

function toAdminTest(test: TestLike): DiagnosticTestAdmin {
  return {
    id: test._id.toString(),
    courseId: COMMON_TEST_KEY,
    title: test.title,
    instructions: instructionPoints(test.instructions),
    timeLimitMinutes: test.timeLimitMinutes ?? 0,
    questionsPerAttempt: storedQuestionsPerAttempt(test),
    paper: resolvePaper(test.paper),
    published: Boolean(test.published),
    questions: test.questions.map((question) => ({
      id: question._id.toString(),
      code: question.code ?? "",
      topic: question.topic ?? "",
      difficulty: question.difficulty ?? "",
      prompt: question.prompt ?? "",
      options: [...question.options],
      correctIndex: question.correctIndex,
      explanation: question.explanation ?? "",
    })),
    createdAt: iso(test.createdAt),
    updatedAt: iso(test.updatedAt),
  };
}

function toResult(submission: {
  courseTitle: string;
  testTitle: string;
  durationSeconds?: number | null;
  timeLimitMinutes?: number | null;
  results: {
    totalQuestions: number;
    correct: number;
    incorrect: number;
    unanswered: number;
    percentage: number;
  };
}): DiagnosticResult {
  return {
    courseTitle: submission.courseTitle,
    testTitle: submission.testTitle,
    totalQuestions: submission.results.totalQuestions,
    correct: submission.results.correct,
    incorrect: submission.results.incorrect,
    unanswered: submission.results.unanswered,
    percentage: submission.results.percentage,
    durationSeconds: submission.durationSeconds ?? 0,
    timeLimitMinutes: submission.timeLimitMinutes ?? 0,
  };
}

function toReport(submission: {
  courseTitle: string;
  testTitle: string;
  durationSeconds?: number | null;
  timeLimitMinutes?: number | null;
  results: {
    totalQuestions: number;
    correct: number;
    incorrect: number;
    unanswered: number;
    percentage: number;
  };
  questions?: Array<{
    questionId: string;
    code?: string;
    topic?: string;
    difficulty?: string;
    prompt: string;
    options: string[];
    correctIndex: number;
    selectedIndex?: number | null;
    explanation?: string;
    isCorrect?: boolean;
  }> | null;
}): DiagnosticReport {
  return {
    ...toResult(submission),
    questions: (submission.questions ?? []).map((question) => ({
      questionId: question.questionId,
      code: question.code ?? "",
      topic: question.topic ?? "",
      difficulty: question.difficulty ?? "",
      prompt: question.prompt,
      options: [...question.options],
      correctIndex: question.correctIndex,
      selectedIndex: readIndex(question.selectedIndex),
      explanation: question.explanation ?? "",
      isCorrect: Boolean(question.isCorrect),
    })),
  };
}

function completionDuration(startedAt: Date | undefined, limitMinutes: number) {
  const started = startedAt ? new Date(startedAt).getTime() : Date.now();
  const elapsed = Math.max(0, Math.round((Date.now() - started) / 1000));
  return Math.min(elapsed, Math.max(1, limitMinutes) * 60);
}

function toSummary(submission: SubmissionLike): DiagnosticSubmissionSummary {
  return {
    id: submission._id.toString(),
    courseId: COMMON_TEST_KEY,
    studentName: submission.studentName,
    email: submission.email?.trim().toLowerCase() ?? "",
    contactNumber: submission.contactNumber,
    country: submission.country,
    countryCode: submission.countryCode,
    createdAt: iso(submission.createdAt),
    seen: submission.seen === true,
    ...toResult(submission),
  };
}

function questionObjectId(id?: string) {
  if (id) {
    const existing = toObjectId(id);
    if (existing) return existing;
  }
  return new mongoose.Types.ObjectId();
}

function storedQuestionsPerAttempt(test: {
  questionsPerAttempt?: number | null;
  questions?: readonly unknown[] | null;
  questionCount?: number;
}) {
  const bank = test.questionCount ?? test.questions?.length ?? 0;
  const requested = test.questionsPerAttempt;
  if (
    typeof requested === "number" &&
    Number.isInteger(requested) &&
    requested >= 1
  ) {
    return requested;
  }
  return bank;
}

function toListTest(test: {
  _id: mongoose.Types.ObjectId;
  title: string;
  published: boolean;
  timeLimitMinutes?: number;
  questionsPerAttempt?: number;
  updatedAt?: Date;
  questionCount: number;
}) {
  return {
    id: String(test._id),
    title: test.title,
    published: Boolean(test.published),
    questionCount: test.questionCount,
    questionsPerAttempt: storedQuestionsPerAttempt(test),
    timeLimitMinutes: test.timeLimitMinutes ?? 0,
    updatedAt: iso(test.updatedAt),
  };
}

export async function listAdminTests(): Promise<AdminTestListItem[]> {
  await ensureDb("admin-tests");
  const tests = await DiagnosticTest.aggregate<{
    _id: mongoose.Types.ObjectId;
    scope?: string;
    title: string;
    published: boolean;
    timeLimitMinutes?: number;
    questionsPerAttempt?: number;
    updatedAt?: Date;
    questionCount: number;
  }>([
    { $match: { scope: "common" } },
    {
      $project: {
        scope: 1,
        title: 1,
        published: 1,
        timeLimitMinutes: 1,
        questionsPerAttempt: 1,
        updatedAt: 1,
        questionCount: { $size: { $ifNull: ["$questions", []] } },
      },
    },
  ]);

  return [
    {
      course: COMMON_ADMIN_COURSE,
      test: tests[0] ? toListTest(tests[0]) : null,
    },
  ];
}

export async function getAdminTest(courseParam: string) {
  await ensureDb("admin-test");
  if (!isCommonTestParam(courseParam)) return null;
  const test = await DiagnosticTest.findOne({
    scope: "common",
  }).lean<TestLike>();
  return {
    course: COMMON_ADMIN_COURSE,
    test: test ? toAdminTest(test) : null,
  };
}

export async function saveAdminTest(courseParam: string, input: TestInput) {
  await ensureDb("save-test");
  if (!isCommonTestParam(courseParam)) return null;

  if (input.published) {
    const reason = publishBlockReason(input);
    if (reason) throw new RequestError(reason, 400);
  }

  const questions = input.questions.map((question) => ({
    _id: questionObjectId(question.id),
    code: question.code,
    topic: question.topic,
    difficulty: question.difficulty,
    prompt: question.prompt,
    options: question.options,
    correctIndex: question.correctIndex,
    explanation: question.explanation,
  }));
  const ids = questions.map((question) => String(question._id));
  if (new Set(ids).size !== ids.length) {
    throw new RequestError("Each question needs its own id.", 400);
  }

  const test = await DiagnosticTest.findOneAndUpdate(
    { scope: "common" },
    {
      $set: {
        scope: "common",
        title: input.title,
        instructions: input.instructions,
        timeLimitMinutes: input.timeLimitMinutes,
        questionsPerAttempt: input.questionsPerAttempt,
        paper: input.paper,
        published: input.published,
        questions,
      },
    },
    {
      upsert: true,
      returnDocument: "after",
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );

  if (!test) {
    throw new RequestError("Could not save the test. Try again.", 500);
  }

  revalidatePublicCatalog();
  return toAdminTest(test.toObject() as TestLike);
}

export async function setTestPublished(
  courseParam: string,
  published: boolean,
) {
  await ensureDb("publish-test");
  if (!isCommonTestParam(courseParam)) return null;

  const test = await DiagnosticTest.findOne({ scope: "common" });
  if (!test) {
    throw new RequestError(
      "Create the Scholarship Test before changing its status.",
      404,
    );
  }

  if (published) {
    const reason = publishBlockReason({
      title: test.title,
      timeLimitMinutes: test.timeLimitMinutes,
      questionsPerAttempt: storedQuestionsPerAttempt(test),
      paper: test.paper,
      questions: test.questions.map((question) => ({
        code: question.code ?? "",
        topic: question.topic ?? "",
        difficulty: question.difficulty ?? "",
        prompt: question.prompt ?? "",
        options: question.options,
        correctIndex: question.correctIndex,
      })),
    });
    if (reason) throw new RequestError(reason, 400);
  }

  test.published = published;
  await test.save();
  revalidatePublicCatalog();
  return toAdminTest(test.toObject() as TestLike);
}

export async function deleteAdminTest(courseParam: string) {
  await ensureDb("delete-test");
  if (!isCommonTestParam(courseParam)) return false;
  const deleted = await DiagnosticTest.deleteOne({ scope: "common" });
  await DiagnosticAttempt.deleteMany({ scope: "common", consumed: false });
  if (deleted.deletedCount > 0) revalidatePublicCatalog();
  return deleted.deletedCount > 0;
}

export const getCommonDiagnosticPage = cache(
  async function getCommonDiagnosticPage(): Promise<
    | { status: "ok"; test: DiagnosticTestPublic }
    | { status: "missing" }
    | { status: "error" }
  > {
    try {
      await ensureDb("common-diagnostic-page");
      const test = await DiagnosticTest.findOne({
        scope: "common",
        published: true,
      }).lean<TestLike>();
      if (!test || !isReadyTest(test)) return { status: "missing" };
      return {
        status: "ok",
        test: toPublicTest(test, {
          questions: [],
          questionCount: servedQuestionCount(test),
          sampleQuestion: test.questions[0] ?? null,
        }),
      };
    } catch (error) {
      console.error("Failed to load common diagnostic test", error);
      return { status: "error" };
    }
  },
);

export async function listIndexableDiagnostics(): Promise<
  { path: string; updatedAt: Date }[]
> {
  try {
    await ensureDb("seo-diagnostics");
    const test = await DiagnosticTest.findOne({
      scope: "common",
      published: true,
    })
      .select(
        "scope published timeLimitMinutes questionsPerAttempt paper.topic paper.difficulty paper.count questions.code questions.topic questions.difficulty questions.prompt questions.options questions.correctIndex updatedAt",
      )
      .lean<TestLike | null>();
    if (!test || !isReadyTest(test)) return [];
    return [
      {
        path: `/diagnostic/${COMMON_TEST_KEY}`,
        updatedAt: new Date(iso(test.updatedAt)),
      },
    ];
  } catch (error) {
    console.error("Failed to list diagnostics for sitemap", error);
    return [];
  }
}

export async function hasPublishedCommonTest() {
  try {
    await ensureDb("common-diagnostic-flag");
    const test = await DiagnosticTest.findOne({
      scope: "common",
      published: true,
    })
      .select(
        "published timeLimitMinutes questionsPerAttempt paper.topic paper.difficulty paper.count questions.code questions.topic questions.difficulty questions.prompt questions.options questions.correctIndex",
      )
      .lean<TestLike | null>();
    return Boolean(test && isReadyTest(test));
  } catch (error) {
    console.error("Failed to check common diagnostic test", error);
    return false;
  }
}

const ALREADY_TAKEN = "This email has already taken the Scholarship Test.";

function duplicateKey(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
}

export async function startDiagnosticAttempt(param: string, email: string) {
  await ensureDb("diagnostic-attempt");
  if (!isCommonTestParam(param)) return null;
  const normalized = email.trim().toLowerCase();
  const test = await DiagnosticTest.findOne({
    scope: "common",
    published: true,
  }).lean<TestLike>();
  if (
    !test ||
    !isReadyTest(test) ||
    poolGap(test.questions, resolvePaper(test.paper))
  )
    return null;

  const priorSubmission = await DiagnosticSubmission.findOne({
    scope: "common",
    email: normalized,
  })
    .select("questions.topic")
    .lean<{ questions?: Array<{ topic?: string }> } | null>();
  if (priorSubmission?.questions?.some((question) => question.topic?.trim())) {
    throw new RequestError(ALREADY_TAKEN, 409);
  }

  const open = await DiagnosticAttempt.findOne({
    scope: "common",
    email: normalized,
  });
  if (open?.scoredAt || open?.consumed) {
    throw new RequestError(ALREADY_TAKEN, 409);
  }
  if (open) {
    const resumed = resumeAttempt(test, open);
    if (resumed) return resumed;
    await DiagnosticAttempt.deleteOne({ _id: open._id });
  }

  try {
    return await createAttempt(test, normalized);
  } catch (error) {
    if (!duplicateKey(error)) throw error;
    const winner = await DiagnosticAttempt.findOne({
      scope: "common",
      email: normalized,
    });
    if (winner?.scoredAt || winner?.consumed) {
      throw new RequestError(ALREADY_TAKEN, 409);
    }
    if (winner) {
      const resumed = resumeAttempt(test, winner);
      if (resumed) return resumed;
    }
    throw new RequestError(ALREADY_TAKEN, 409);
  }
}

function questionsInOrder(test: TestLike, order: string[]) {
  const byId = new Map(
    test.questions.map((question) => [String(question._id), question]),
  );
  return order.flatMap((id) => {
    const question = byId.get(id);
    return question ? [question] : [];
  });
}

function readOrders(attempt: {
  questionIds: string[];
  optionOrders?: unknown;
}) {
  if (attempt.optionOrders == null) {
    return attempt.questionIds.map(
      () => [0, 1, 2, 3] as [number, number, number, number],
    );
  }
  if (
    !Array.isArray(attempt.optionOrders) ||
    attempt.optionOrders.length !== attempt.questionIds.length
  ) {
    return null;
  }
  const orders = attempt.optionOrders.map((order) =>
    Array.isArray(order) ? order.map((item) => Number(item)) : [],
  );
  if (!orders.every((order) => isOptionOrder(order))) return null;
  return orders;
}

function presentedQuestions(
  test: TestLike,
  ids: string[],
  orders: readonly (readonly number[])[],
) {
  const source = questionsInOrder(test, ids);
  if (source.length !== ids.length || orders.length !== ids.length) return null;
  return source.map((question, index) => {
    const order = orders[index] ?? [];
    const shown = applyOptionOrder(
      question.options,
      order,
      question.correctIndex,
    );
    return {
      id: String(question._id),
      code: question.code ?? "",
      topic: question.topic ?? "",
      difficulty: question.difficulty ?? "",
      prompt: question.prompt ?? "",
      options: shown.options,
      correctIndex: shown.correctIndex,
      explanation: question.explanation ?? "",
    };
  });
}

function attemptPayload(
  test: TestLike,
  attempt: {
    token: string;
    startedAt: Date;
    expiresAt: Date;
    questionIds: string[];
    optionOrders?: unknown;
  },
) {
  const orders = readOrders(attempt);
  if (!orders) return null;
  const presented = presentedQuestions(test, attempt.questionIds, orders);
  if (!presented || presented.length !== servedQuestionCount(test)) return null;
  return {
    attemptToken: attempt.token,
    startedAt: new Date(attempt.startedAt).toISOString(),
    expiresAt: new Date(attempt.expiresAt).toISOString(),
    test: toPublicTest(test, {
      questions: presented.map((question) => ({
        _id: { toString: () => question.id },
        prompt: question.prompt,
        options: question.options,
        correctIndex: question.correctIndex,
      })),
      questionCount: presented.length,
    }),
  };
}

function resumeAttempt(
  test: TestLike,
  attempt: {
    token: string;
    startedAt: Date;
    expiresAt: Date;
    questionIds: string[];
    optionOrders?: unknown;
  },
) {
  if (attempt.expiresAt.getTime() <= Date.now()) return null;
  return attemptPayload(test, attempt);
}

async function createAttempt(test: TestLike, email: string) {
  const plan = resolvePaper(test.paper);
  const drawn = drawPaper(
    test.questions,
    (exclusive) => randomInt(exclusive),
    plan,
  );
  if (drawn.length !== servedQuestionCount(test)) return null;
  const optionOrders = drawn.map(() =>
    shuffleOptionOrder((exclusive) => randomInt(exclusive)),
  );
  const questionIds = drawn.map((question) => question._id.toString());
  const startedAt = new Date();
  const expiresAt = new Date(Date.now() + ATTEMPT_TTL_MS);
  const attempt = await DiagnosticAttempt.create({
    token: randomBytes(32).toString("hex"),
    scope: "common",
    email,
    test: new mongoose.Types.ObjectId(String(test._id)),
    questionIds,
    optionOrders,
    startedAt,
    consumed: false,
    expiresAt,
  });

  return attemptPayload(test, {
    token: attempt.token,
    startedAt,
    expiresAt,
    questionIds,
    optionOrders,
  });
}

function evalQuestions(
  test: TestLike,
  attempt: { questionIds: string[]; optionOrders?: unknown },
): Parameters<typeof evaluateDiagnostic>[0] {
  const orders = readOrders(attempt);
  const presented = orders
    ? presentedQuestions(test, attempt.questionIds, orders)
    : null;
  if (!presented) {
    throw new RequestError(
      "This test was updated. Refresh the page and start again.",
      409,
    );
  }
  return presented;
}

function assertCurrentQuestions(
  attempt: { questionIds: string[] },
  test: TestLike,
) {
  const allowed = new Set(
    test.questions.map((question) => String(question._id)),
  );
  const ids = attempt.questionIds;
  const seen = new Set<string>();
  const stillAvailable =
    ids.length > 0 &&
    ids.length === servedQuestionCount(test) &&
    ids.every((id) => {
      if (seen.has(id) || !allowed.has(id)) return false;
      seen.add(id);
      return true;
    });
  if (!stillAvailable) {
    throw new RequestError(
      "This test was updated. Refresh the page and start again.",
      409,
    );
  }
}

function storedAnswers(attempt: {
  scoredAt?: Date | null;
  answers?: Array<{ questionId: string; selectedIndex?: number | null }> | null;
}): EvalAnswer[] | null {
  if (!attempt.scoredAt) return null;
  return (attempt.answers ?? []).map((answer) => ({
    questionId: answer.questionId,
    selectedIndex: readIndex(answer.selectedIndex),
  }));
}

function scoreFrom(
  attempt: { startedAt: Date },
  test: TestLike,
  courseTitle: string,
  evaluation: Extract<ReturnType<typeof evaluateDiagnostic>, { ok: true }>,
): DiagnosticResult {
  return {
    courseTitle,
    testTitle: test.title,
    ...evaluation.results,
    durationSeconds: completionDuration(
      attempt.startedAt,
      test.timeLimitMinutes ?? 1,
    ),
    timeLimitMinutes: test.timeLimitMinutes ?? 0,
  };
}

async function loadSubmittableAttempt(param: string, token: string) {
  if (!isCommonTestParam(param)) {
    throw new RequestError("This Scholarship Test is not available.", 404);
  }
  const attempt = await DiagnosticAttempt.findOne({
    token,
    scope: "common",
  });
  if (!attempt) {
    throw new RequestError(
      "This attempt is no longer valid. Start the test again.",
      409,
    );
  }
  const test = await DiagnosticTest.findOne({
    _id: attempt.test,
    scope: "common",
    published: true,
  }).lean<TestLike | null>();
  if (!test || !isReadyTest(test)) {
    throw new RequestError("This Scholarship Test is not available.", 404);
  }
  return {
    attempt,
    test,
    courseTitle: COMMON_COURSE_TITLE,
  };
}

async function savedSubmission(attemptId: mongoose.Types.ObjectId) {
  return DiagnosticSubmission.findOne({
    attempt: attemptId,
  }).lean<SubmissionLike | null>();
}

async function markConsumed(attempt: {
  _id: mongoose.Types.ObjectId;
  consumed?: boolean;
}) {
  if (attempt.consumed) return;
  await DiagnosticAttempt.updateOne(
    { _id: attempt._id },
    { $set: { consumed: true } },
  );
}

async function lockScore(
  attemptId: mongoose.Types.ObjectId,
  answers: EvalAnswer[],
) {
  await DiagnosticAttempt.updateOne(
    { _id: attemptId, scoredAt: { $exists: false } },
    { $set: { answers, scoredAt: new Date() } },
  );
  const fresh = await DiagnosticAttempt.findById(attemptId);
  const saved = fresh ? storedAnswers(fresh) : null;
  if (!fresh?.scoredAt || !saved) {
    throw new RequestError("Could not save this attempt. Try again.", 409);
  }
  return { attempt: fresh, answers: saved };
}

export async function scoreDiagnostic(param: string, body: unknown) {
  const parsed = diagnosticScoreSchema.safeParse(body);
  if (!parsed.success) {
    throw new RequestError(
      parsed.error.issues[0]?.message ?? "Check the test and try again.",
      400,
    );
  }

  await ensureDb("score-diagnostic");
  const loaded = await loadSubmittableAttempt(param, parsed.data.attemptToken);
  const existing = await savedSubmission(loaded.attempt._id);
  if (existing) {
    await markConsumed(loaded.attempt);
    return toResult(existing);
  }

  assertCurrentQuestions(loaded.attempt, loaded.test);
  let answers = storedAnswers(loaded.attempt);
  let startedAt = loaded.attempt.startedAt;
  if (!answers) {
    if (loaded.attempt.expiresAt.getTime() <= Date.now()) {
      throw new RequestError(
        "This attempt has expired. Refresh the page and start again.",
        409,
      );
    }
    const preview = evaluateDiagnostic(
      evalQuestions(loaded.test, loaded.attempt),
      parsed.data.answers,
    );
    if (!preview.ok) throw new RequestError(preview.message, 409);
    const locked = await lockScore(loaded.attempt._id, parsed.data.answers);
    answers = locked.answers;
    startedAt = locked.attempt.startedAt;
  }

  const evaluation = evaluateDiagnostic(
    evalQuestions(loaded.test, loaded.attempt),
    answers,
  );
  if (!evaluation.ok) throw new RequestError(evaluation.message, 409);
  return scoreFrom({ startedAt }, loaded.test, loaded.courseTitle, evaluation);
}

async function createSubmission(
  loaded: Awaited<ReturnType<typeof loadSubmittableAttempt>>,
  input: DiagnosticSubmitInput,
  answers: EvalAnswer[],
) {
  const evaluation = evaluateDiagnostic(
    evalQuestions(loaded.test, loaded.attempt),
    answers,
  );
  if (!evaluation.ok) throw new RequestError(evaluation.message, 409);

  const country = findCountryByName(input.country.trim());
  if (!country) throw new RequestError("Select your country", 400);

  try {
    const submission = await DiagnosticSubmission.create({
      scope: "common",
      test: loaded.attempt.test,
      attempt: loaded.attempt._id,
      studentName: normalizeStudentName(input.studentName),
      email: input.email.trim().toLowerCase(),
      contactNumber: formatContactNumber(country.code, input.contactNumber),
      countryCode: country.code,
      country: country.name,
      courseTitle: loaded.courseTitle,
      testTitle: loaded.test.title,
      durationSeconds: completionDuration(
        loaded.attempt.startedAt,
        loaded.test.timeLimitMinutes ?? 1,
      ),
      timeLimitMinutes: loaded.test.timeLimitMinutes,
      answers: answers.map((answer) => ({
        questionId: answer.questionId,
        selectedIndex: answer.selectedIndex,
      })),
      results: evaluation.results,
      questions: evaluation.questions,
      seen: false,
    });
    await markConsumed(loaded.attempt);
    return toResult(submission);
  } catch (error) {
    const duplicate =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: unknown }).code === 11000;
    if (!duplicate) throw error;

    const saved = await savedSubmission(loaded.attempt._id);
    if (!saved) throw error;
    await markConsumed(loaded.attempt);
    return toResult(saved);
  }
}

export async function submitDiagnostic(param: string, body: unknown) {
  const parsed = diagnosticSubmitSchema.safeParse(body);
  if (!parsed.success) {
    throw new RequestError(
      parsed.error.issues[0]?.message ?? "Check the form and try again.",
      400,
    );
  }

  const contactError = studentContactError(parsed.data);
  if (contactError) throw new RequestError(contactError, 400);

  await ensureDb("submit-diagnostic");
  const loaded = await loadSubmittableAttempt(param, parsed.data.attemptToken);
  const existing = await savedSubmission(loaded.attempt._id);
  if (existing) {
    await markConsumed(loaded.attempt);
    return toResult(existing);
  }

  assertCurrentQuestions(loaded.attempt, loaded.test);
  const answers = storedAnswers(loaded.attempt);
  if (!answers) {
    throw new RequestError("Finish the test before opening the report.", 409);
  }

  return createSubmission(loaded, parsed.data, answers);
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parsePage(value: string | null) {
  if (!value || !/^\d+$/.test(value)) return 1;
  const page = Number(value);
  if (!Number.isSafeInteger(page) || page < 1) return 1;
  return Math.min(page, 10000);
}

function parseScore(value: string, label: string) {
  if (!/^\d{1,3}$/.test(value)) {
    throw new RequestError(`${label} must be a number from 0 to 100`, 400);
  }
  const score = Number(value);
  if (score > 100) {
    throw new RequestError(`${label} must be a number from 0 to 100`, 400);
  }
  return score;
}

function parseDay(value: string, end: boolean) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new RequestError("Enter a valid date", 400);
  }
  const date = new Date(`${value}T${end ? "23:59:59.999" : "00:00:00.000"}Z`);
  if (Number.isNaN(date.getTime())) {
    throw new RequestError("Enter a valid date", 400);
  }
  return date;
}

export async function listSubmissions(params: URLSearchParams) {
  await ensureDb("test-submissions");
  const pageSize = 20;
  const requestedPage = parsePage(params.get("page"));
  const filter: Record<string, unknown> = { scope: "common" };

  const name = params.get("name")?.trim() ?? "";
  if (name) {
    if (name.length > 80) {
      throw new RequestError("Name search is too long", 400);
    }
    filter.studentName = { $regex: escapeRegex(name), $options: "i" };
  }

  const minScore = params.get("minScore")?.trim() ?? "";
  const maxScore = params.get("maxScore")?.trim() ?? "";
  if (minScore || maxScore) {
    const range: { $gte?: number; $lte?: number } = {};
    if (minScore) range.$gte = parseScore(minScore, "Minimum score");
    if (maxScore) range.$lte = parseScore(maxScore, "Maximum score");
    if (
      range.$gte !== undefined &&
      range.$lte !== undefined &&
      range.$gte > range.$lte
    ) {
      throw new RequestError(
        "Minimum score cannot be higher than maximum score",
        400,
      );
    }
    filter["results.percentage"] = range;
  }

  const from = params.get("from")?.trim() ?? "";
  const to = params.get("to")?.trim() ?? "";
  if (from || to) {
    const createdAt: { $gte?: Date; $lte?: Date } = {};
    if (from) createdAt.$gte = parseDay(from, false);
    if (to) createdAt.$lte = parseDay(to, true);
    if (
      createdAt.$gte &&
      createdAt.$lte &&
      createdAt.$gte.getTime() > createdAt.$lte.getTime()
    ) {
      throw new RequestError("Start date cannot be after the end date", 400);
    }
    filter.createdAt = createdAt;
  }

  const total = await DiagnosticSubmission.countDocuments(filter);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, pageCount);
  const items = await DiagnosticSubmission.find(filter)
    .select(
      "studentName email contactNumber country countryCode courseTitle testTitle durationSeconds timeLimitMinutes results seen createdAt",
    )
    .sort({ createdAt: -1 })
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .lean<SubmissionLike[]>();

  return {
    items: items.map((item) => toSummary(item)),
    page,
    pageSize,
    total,
    pageCount,
  };
}

export async function getSubmission(id: string) {
  await ensureDb("test-submission");
  const objectId = toObjectId(id);
  if (!objectId) return null;
  const submission =
    await DiagnosticSubmission.findById(objectId).lean<SubmissionLike>();
  if (!submission) return null;

  return {
    ...toSummary(submission),
    questions: toReport(submission).questions,
  } satisfies DiagnosticSubmissionDetail;
}

export async function toggleSubmissionSeen(id: string) {
  await ensureDb("test-submission-seen");
  const objectId = toObjectId(id);
  if (!objectId) return null;
  const submission = await DiagnosticSubmission.findById(objectId);
  if (!submission) return null;
  submission.seen = submission.seen !== true;
  await submission.save();
  return submission.seen === true;
}
