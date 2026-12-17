"use client";

import { useState } from "react";
import { redirectIfExpired } from "~/components/admin/expired-session";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";
import { ConfirmDialog } from "~/components/admin";
import { ButtonLock } from "~/components/admin/button-lock";
import {
  UnsavedChangesDialog,
  useUnsavedChanges,
} from "~/components/admin/unsaved-changes";
import {
  AdminPageHeader,
  AdminEmptyState,
  AdminErrorState,
  AdminLoading,
} from "~/components/admin/admin-page";
import { MathText } from "~/components/math-text";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { Label } from "~/components/ui/label";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import {
  MAX_INSTRUCTION_LENGTH,
  MAX_QUESTION_BANK,
  MAX_TEST_INSTRUCTIONS,
  MAX_TEST_QUESTIONS,
  normalizeWholeNumber,
  testDraftSaveBlocked,
  testSnapshot,
} from "~/lib/admin-form-state";
import {
  DIFFICULTIES,
  paperCount,
  paperSize,
  poolGap,
  resolvePaper,
  TOPICS,
  type Difficulty,
  type PaperSlot,
} from "~/lib/test-paper";
import { containsMath, readableMath } from "~/lib/math-markup";
import { publishBlockReason, testInputSchema } from "~/lib/validations";
import type {
  AdminTestCourseSummary,
  DiagnosticQuestionAdmin,
  DiagnosticTestAdmin,
} from "~/types";

type InstructionDraft = {
  key: string;
  value: string;
};

type DraftQuestion = {
  key: string;
  id?: string;
  code: string;
  topic: string;
  difficulty: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
};

function blankInstruction(value = ""): InstructionDraft {
  return { key: crypto.randomUUID(), value };
}

function instructionDrafts(values: string[]) {
  const source = values.length > 0 ? values : [""];
  return source.map((value, index) => ({
    key: `seed-${index}`,
    value,
  }));
}

function blankQuestion(key = crypto.randomUUID()): DraftQuestion {
  return {
    key,
    code: "",
    topic: "",
    difficulty: "",
    prompt: "",
    options: ["", "", "", ""],
    correctIndex: 0,
    explanation: "",
  };
}

function fromSaved(question: DiagnosticQuestionAdmin): DraftQuestion {
  const options = [...question.options, "", "", "", ""].slice(0, 4) as [
    string,
    string,
    string,
    string,
  ];
  return {
    key: question.id,
    id: question.id,
    code: question.code,
    topic: question.topic,
    difficulty: question.difficulty,
    prompt: question.prompt,
    options,
    correctIndex: question.correctIndex,
    explanation: question.explanation,
  };
}

function testDraftSnapshot(
  title: string,
  instructions: readonly string[],
  timeLimitMinutes: string,
  questionsPerAttempt: string,
  published: boolean,
  questions: DraftQuestion[],
  paper: readonly PaperSlot[],
) {
  return testSnapshot({
    title,
    instructions,
    timeLimitMinutes,
    questionsPerAttempt,
    paper,
    published,
    questions,
  });
}

function paperTopics(plan: readonly PaperSlot[]) {
  const known = new Set<string>(TOPICS);
  const extra = [
    ...new Set(
      plan.map((slot) => slot.topic).filter((topic) => !known.has(topic)),
    ),
  ];
  return [...TOPICS, ...extra];
}

function commitTrimmed(
  event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
  apply: (value: string) => void,
) {
  const next = event.target.value.trim();
  if (next !== event.target.value) apply(next);
}

function buildEditor(initial: {
  course: AdminTestCourseSummary;
  test: DiagnosticTestAdmin | null;
}) {
  if (initial.test) {
    const test = initial.test;
    const questions = test.questions.map(fromSaved);
    const instructions = instructionDrafts(test.instructions);
    const time = test.timeLimitMinutes ? String(test.timeLimitMinutes) : "";
    const plan = resolvePaper(test.paper);
    const asked = String(paperSize(plan));
    return {
      course: initial.course,
      exists: true,
      title: test.title,
      instructions,
      timeLimitMinutes: time,
      plan,
      published: test.published,
      questions,
      openKey: null,
      savedSnapshot: testDraftSnapshot(
        test.title,
        instructions.map((instruction) => instruction.value),
        time,
        asked,
        test.published,
        questions,
        plan,
      ),
    };
  }

  const nextTitle =
    initial.course.id === "common"
      ? "Common Diagnostic Test"
      : `${initial.course.title} Diagnostic Test`;
  const firstQuestion = blankQuestion("seed-0");
  const instructions = instructionDrafts([]);
  const plan = resolvePaper(undefined);
  return {
    course: initial.course,
    exists: false,
    title: nextTitle,
    instructions,
    timeLimitMinutes: "",
    plan,
    published: false,
    questions: [firstQuestion],
    openKey: firstQuestion.key,
    savedSnapshot: testDraftSnapshot(
      nextTitle,
      instructions.map((instruction) => instruction.value),
      "",
      String(paperSize(plan)),
      false,
      [firstQuestion],
      plan,
    ),
  };
}

export default function AdminTestEditor({
  courseId,
  initial,
}: {
  courseId: string;
  initial: {
    course: AdminTestCourseSummary;
    test: DiagnosticTestAdmin | null;
  };
}) {
  const router = useRouter();
  const [start] = useState(() => buildEditor(initial));
  const course = start.course;
  const [title, setTitle] = useState(start.title);
  const [instructions, setInstructions] = useState(start.instructions);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(
    start.timeLimitMinutes,
  );
  const [plan, setPlan] = useState(start.plan);
  const [tab, setTab] = useState("details");
  const [bankQuery, setBankQuery] = useState("");
  const [bankTopic, setBankTopic] = useState("");
  const [bankDifficulty, setBankDifficulty] = useState("");
  const [published, setPublished] = useState(start.published);
  const [questions, setQuestions] = useState(start.questions);
  const [openKey, setOpenKey] = useState<string | null>(start.openKey);
  const loading = false;
  const [saving, setSaving] = useState(false);
  const [pendingAction, setPendingAction] = useState<
    "draft" | "visibility" | null
  >(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [exists, setExists] = useState(start.exists);
  const [pendingDelete, setPendingDelete] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<DraftQuestion | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [publishAttempted, setPublishAttempted] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState<string | null>(
    start.savedSnapshot,
  );
  const questionsPerAttempt = String(paperSize(plan));
  const draftSnapshot = testDraftSnapshot(
    title,
    instructions.map((instruction) => instruction.value),
    timeLimitMinutes,
    questionsPerAttempt,
    published,
    questions,
    plan,
  );
  const isDirty =
    !loading && savedSnapshot !== null && draftSnapshot !== savedSnapshot;
  const unsaved = useUnsavedChanges(isDirty);

  function updateInstruction(key: string, value: string) {
    setInstructions((current) =>
      current.map((instruction) =>
        instruction.key === key ? { ...instruction, value } : instruction,
      ),
    );
  }

  function removeInstruction(key: string) {
    setInstructions((current) =>
      current.filter((instruction) => instruction.key !== key),
    );
  }

  function addInstruction() {
    setInstructions((current) => [...current, blankInstruction()]);
  }

  function updateQuestion(key: string, patch: Partial<DraftQuestion>) {
    setQuestions((current) =>
      current.map((question) =>
        question.key === key ? { ...question, ...patch } : question,
      ),
    );
  }

  function updateOption(key: string, optionIndex: number, value: string) {
    setQuestions((current) =>
      current.map((question) => {
        if (question.key !== key) return question;
        const options = [...question.options] as [
          string,
          string,
          string,
          string,
        ];
        options[optionIndex] = value;
        return { ...question, options };
      }),
    );
  }

  function moveQuestion(index: number, direction: -1 | 1) {
    setQuestions((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = current.slice();
      const [item] = next.splice(index, 1);
      if (!item) return current;
      next.splice(target, 0, item);
      return next;
    });
  }

  function addQuestion() {
    const question = blankQuestion();
    setQuestions((current) => [...current, question]);
    setOpenKey(question.key);
    setTab("bank");
    setBankQuery("");
    setBankTopic("");
    setBankDifficulty("");
  }

  function revealQuestion(key: string | null) {
    if (!key) return;
    setTab("bank");
    setBankQuery("");
    setBankTopic("");
    setBankDifficulty("");
    setOpenKey(key);
  }

  function changeDraw(topic: string, difficulty: Difficulty, next: number) {
    const count = Math.max(0, Math.min(20, next));
    setPlan((current) => {
      const rest = current.filter(
        (slot) => !(slot.topic === topic && slot.difficulty === difficulty),
      );
      if (count < 1) return rest;
      return [...rest, { topic, difficulty, count }];
    });
  }

  async function save(nextPublished: boolean) {
    if (saving || deleting) return;
    if (testDraftSaveBlocked({ title, timeLimitMinutes, questionsPerAttempt }))
      return;
    if (nextPublished === published && !isDirty) return;
    setError("");
    setNotice("");
    setFieldErrors({});
    setPublishAttempted(nextPublished);
    const payload = {
      title,
      instructions: instructions
        .map((instruction) => instruction.value.trim())
        .filter(Boolean),
      timeLimitMinutes: Number(timeLimitMinutes),
      questionsPerAttempt: Number(questionsPerAttempt),
      paper: plan
        .filter((slot) => slot.topic.trim() && slot.count > 0)
        .map((slot) => ({
          topic: slot.topic.trim(),
          difficulty: slot.difficulty,
          count: slot.count,
        })),
      published: nextPublished,
      questions: questions.map((question) => ({
        id: question.id,
        code: question.code,
        topic: question.topic,
        difficulty: question.difficulty,
        prompt: question.prompt,
        options: question.options,
        correctIndex: question.correctIndex,
        explanation: question.explanation,
      })),
    };

    if (nextPublished) {
      const reason = publishBlockReason(payload);
      if (reason) {
        setError(reason);
        const incomplete = questions.find(
          (question) =>
            !question.code.trim() ||
            !question.topic.trim() ||
            !question.difficulty.trim() ||
            !question.prompt.trim() ||
            question.options.some((option) => !option.trim()),
        );
        if (incomplete) revealQuestion(incomplete.key);
        return;
      }
    }

    const parsed = testInputSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(
        Object.fromEntries(
          parsed.error.issues.map((issue) => [
            issue.path.join("."),
            issue.message,
          ]),
        ),
      );
      const questionIssue = parsed.error.issues.find(
        (issue) =>
          issue.path[0] === "questions" && typeof issue.path[1] === "number",
      );
      if (questionIssue) {
        revealQuestion(questions[Number(questionIssue.path[1])]?.key ?? null);
      }
      setError(
        parsed.error.issues[0]?.message ?? "Check the test and try again.",
      );
      return;
    }

    setPendingAction(nextPublished === published ? "draft" : "visibility");
    setSaving(true);
    try {
      const response = await fetch(`/api/admin/tests/${courseId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (redirectIfExpired(response, (href) => router.replace(href))) return;
      const body = (await response.json()) as {
        success?: boolean;
        message?: string;
        data?: DiagnosticTestAdmin;
      };
      if (!response.ok || !body.success || !body.data) {
        setError(body.message || "Could not save this test.");
        return;
      }
      setExists(true);
      setPublished(body.data.published);
      setTitle(body.data.title);
      const nextInstructions = instructionDrafts(body.data.instructions);
      setInstructions(nextInstructions);
      setTimeLimitMinutes(String(body.data.timeLimitMinutes));
      const savedPlan = resolvePaper(body.data.paper);
      const savedAsked = String(paperSize(savedPlan));
      setPlan(savedPlan);
      const openIndex = questions.findIndex(
        (question) => question.key === openKey,
      );
      const nextQuestions = body.data.questions.map(fromSaved);
      setQuestions(nextQuestions);
      setSavedSnapshot(
        testDraftSnapshot(
          body.data.title,
          nextInstructions.map((instruction) => instruction.value),
          String(body.data.timeLimitMinutes),
          savedAsked,
          body.data.published,
          nextQuestions,
          savedPlan,
        ),
      );
      setOpenKey(body.data.questions[openIndex]?.id ?? null);
      setNotice(
        body.data.published
          ? "Test published. Students can take it from the course card."
          : "Test saved. It stays hidden until you publish it.",
      );
      router.refresh();
    } catch (saveError) {
      console.error("Error saving test:", saveError);
      setError("Could not save this test.");
    } finally {
      setSaving(false);
      setPendingAction(null);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/tests/${courseId}`, {
        method: "DELETE",
      });
      if (redirectIfExpired(response, (href) => router.replace(href))) return;
      const body = (await response.json()) as {
        success?: boolean;
        message?: string;
      };
      if (!response.ok || !body.success) {
        setError(body.message || "Could not delete this test.");
        setPendingDelete(false);
        return;
      }
      setSavedSnapshot(draftSnapshot);
      router.push("/admin/tests");
      router.refresh();
    } catch (deleteError) {
      console.error("Error deleting test:", deleteError);
      setError("Could not delete this test.");
      setPendingDelete(false);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <AdminLoading label="Loading test" variant="editor" />;

  if (!course)
    return (
      <div className="space-y-6">
        <AdminPageHeader title="Diagnostic test" backHref="/admin/tests" />
        <AdminErrorState
          message={error || "Course not found."}
          onRetry={() => router.refresh()}
        />
      </div>
    );

  const titleError =
    fieldErrors.title ||
    (publishAttempted && !title.trim() ? "Enter a test title." : "");
  const timeError =
    fieldErrors.timeLimitMinutes ||
    (publishAttempted &&
    (!Number.isInteger(Number(timeLimitMinutes)) ||
      Number(timeLimitMinutes) < 1 ||
      Number(timeLimitMinutes) > 180)
      ? "Set a time limit between 1 and 180 minutes."
      : "");
  const askedNumber = Number(questionsPerAttempt);
  const draftBlock =
    askedNumber < 1
      ? "Draw at least one question on the paper."
      : askedNumber > MAX_TEST_QUESTIONS
        ? `A paper can have at most ${MAX_TEST_QUESTIONS} questions.`
        : testDraftSaveBlocked({
            title,
            timeLimitMinutes,
            questionsPerAttempt,
          });
  const publishReason = publishBlockReason({
    title,
    timeLimitMinutes: Number(timeLimitMinutes),
    questionsPerAttempt: askedNumber,
    paper: plan,
    questions,
  });
  const saveLocked = Boolean(draftBlock) || !isDirty;
  const publishLocked = published
    ? Boolean(draftBlock)
    : Boolean(publishReason);
  const saveReason = !isDirty
    ? published
      ? "No changes to update"
      : "No changes to save"
    : draftBlock;
  const visibilityReason = published
    ? draftBlock || "Fix the test before unpublishing."
    : publishReason || "Finish the test before publishing.";
  const saveStatus = error
    ? error
    : isDirty
      ? draftBlock ||
        (published
          ? "Unsaved changes. Update the test to keep them."
          : publishReason
            ? `Unsaved changes. Save a draft now. ${publishReason}.`
            : "Unsaved changes. Save a draft, or publish it for students.")
      : !published && publishReason
        ? exists
          ? `No unsaved changes. ${publishReason}.`
          : "Add the test details, then save a draft or publish."
        : !published
          ? "No unsaved changes. Publish when students should take this test."
          : "No unsaved changes.";
  const saveLabel =
    pendingAction === "draft"
      ? "Saving…"
      : published
        ? "Update test"
        : "Save draft";
  const visibilityLabel =
    pendingAction === "visibility"
      ? published
        ? "Unpublishing…"
        : "Publishing…"
      : published
        ? isDirty
          ? "Save & unpublish"
          : "Unpublish"
        : isDirty
          ? "Save & publish"
          : "Publish";
  const selectClass =
    "flex h-11 w-full rounded-admin border border-admin-input bg-transparent px-3 text-sm shadow-sm focus-visible:border-admin-ring focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-admin-ring";
  const bankQueryText = bankQuery.trim().toLowerCase();
  const visibleQuestions = questions
    .map((question, index) => ({ question, index }))
    .filter(({ question }) => {
      const haystack =
        `${question.code} ${question.prompt} ${question.topic}`.toLowerCase();
      return (
        (!bankQueryText || haystack.includes(bankQueryText)) &&
        (!bankTopic || question.topic === bankTopic) &&
        (!bankDifficulty || question.difficulty === bankDifficulty)
      );
    });
  const paperGap = poolGap(questions, plan);
  const topics = paperTopics(plan);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={exists ? "Edit Scholarship Test" : "Create Scholarship Test"}
        description={course.title}
        backHref="/admin/tests"
      >
        <Badge variant={published ? "default" : "secondary"}>
          {published ? "Published" : "Draft"}
        </Badge>
        {exists ? (
          <Button asChild variant="outline">
            <Link href="/admin/tests/submissions">View submissions</Link>
          </Button>
        ) : null}
      </AdminPageHeader>
      {error ? <AdminErrorState message={error} /> : null}
      {notice && !isDirty ? (
        <p
          role="status"
          className="rounded-lg border border-admin-primary/20 bg-admin-primary/5 px-4 py-3 text-sm"
        >
          {notice}
        </p>
      ) : null}
      <fieldset disabled={saving || deleting} className="min-w-0 space-y-6">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="details">Test</TabsTrigger>
            <TabsTrigger value="bank">
              Question bank
              <span className="ml-2 rounded-full bg-admin-muted px-2 py-0.5 text-xs tabular-nums text-admin-muted-foreground">
                {questions.length}
              </span>
            </TabsTrigger>
          </TabsList>
          <TabsContent value="details" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Test settings</CardTitle>
                <CardDescription>
                  Title, time limit, and the instructions students see before
                  they start. The paper below decides how many questions each
                  student answers.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="test-title">Test title</Label>
                  <Input
                    id="test-title"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    onBlur={(event) =>
                      commitTrimmed(event, (value) => setTitle(value))
                    }
                    maxLength={200}
                    aria-invalid={Boolean(titleError)}
                    aria-describedby="test-title-error"
                  />
                  <p id="test-title-error" className="text-sm text-red-600">
                    {titleError}
                  </p>
                </div>
                <div className="max-w-xs space-y-2">
                  <Label htmlFor="test-time">Time limit · minutes</Label>
                  <Input
                    id="test-time"
                    type="number"
                    min={1}
                    max={180}
                    step={1}
                    value={timeLimitMinutes}
                    onChange={(event) =>
                      setTimeLimitMinutes(event.target.value)
                    }
                    onBlur={(event) => {
                      const next = normalizeWholeNumber(event.target.value);
                      if (next !== event.target.value)
                        setTimeLimitMinutes(next);
                    }}
                    placeholder="20"
                    required
                    aria-invalid={Boolean(timeError)}
                    aria-describedby="test-time-error"
                  />
                  <p id="test-time-error" className="text-sm text-red-600">
                    {timeError}
                  </p>
                </div>
                <div className="space-y-3 md:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Label>
                      Student instructions{" "}
                      <span className="font-normal text-admin-muted-foreground">
                        (optional)
                      </span>
                    </Label>
                    <ButtonLock
                      locked={instructions.length >= MAX_TEST_INSTRUCTIONS}
                      reason={`A test can have at most ${MAX_TEST_INSTRUCTIONS} instructions.`}
                    >
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={instructions.length >= MAX_TEST_INSTRUCTIONS}
                        onClick={addInstruction}
                      >
                        <Plus className="size-4" />
                        Add point
                      </Button>
                    </ButtonLock>
                  </div>
                  {instructions.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-admin-border px-4 py-6 text-center">
                      <p className="text-sm font-medium">
                        What should students know before they begin?
                      </p>
                      <p className="mt-1 text-sm text-admin-muted-foreground">
                        Add a point for each instruction. Blank points are not
                        saved.
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-2">
                      {instructions.map((instruction, index) => {
                        const instructionError =
                          fieldErrors[`instructions.${index}`] ?? "";
                        return (
                          <li
                            key={instruction.key}
                            className="flex items-start gap-2"
                          >
                            <span
                              className="mt-3.5 size-1.5 shrink-0 rounded-full bg-admin-primary"
                              aria-hidden="true"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <Label
                                className="sr-only"
                                htmlFor={`instruction-${instruction.key}`}
                              >
                                Instruction {index + 1}
                              </Label>
                              <Input
                                id={`instruction-${instruction.key}`}
                                value={instruction.value}
                                onChange={(event) =>
                                  updateInstruction(
                                    instruction.key,
                                    event.target.value,
                                  )
                                }
                                onBlur={(event) =>
                                  commitTrimmed(event, (value) =>
                                    updateInstruction(instruction.key, value),
                                  )
                                }
                                maxLength={MAX_INSTRUCTION_LENGTH}
                                placeholder="One instruction"
                                aria-invalid={Boolean(instructionError)}
                                aria-describedby={
                                  instructionError
                                    ? `instruction-${instruction.key}-error`
                                    : undefined
                                }
                              />
                              {instructionError ? (
                                <p
                                  id={`instruction-${instruction.key}-error`}
                                  className="text-sm text-red-600"
                                >
                                  {instructionError}
                                </p>
                              ) : null}
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`Remove instruction ${index + 1}`}
                              onClick={() => removeInstruction(instruction.key)}
                              className="mt-0.5 shrink-0 text-admin-muted-foreground hover:text-red-600"
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  <p className="text-xs text-admin-muted-foreground">
                    Shown as a bullet list before the test starts. Blank points
                    are not saved. The test still submits when the countdown
                    ends.
                  </p>
                  {fieldErrors.instructions ? (
                    <p className="text-sm text-red-600">
                      {fieldErrors.instructions}
                    </p>
                  ) : null}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <CardTitle>Paper format</CardTitle>
                  <CardDescription>
                    Each student gets one paper drawn from this grid. Easy
                    questions come first, then medium, then hard. Choices are
                    shuffled for every student.
                  </CardDescription>
                </div>
                <div className="rounded-xl border border-admin-border bg-admin-muted px-4 py-3 text-right">
                  <p className="text-3xl font-semibold tabular-nums leading-none">
                    {askedNumber}
                  </p>
                  <p className="mt-1 text-xs text-admin-muted-foreground">
                    questions on the paper
                  </p>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] border-separate border-spacing-2 text-sm">
                    <thead>
                      <tr>
                        <th className="px-2 text-left text-xs font-medium uppercase tracking-wide text-admin-muted-foreground">
                          Topic
                        </th>
                        {DIFFICULTIES.map((difficulty) => (
                          <th
                            key={difficulty}
                            className="px-2 text-center text-xs font-medium uppercase tracking-wide text-admin-muted-foreground"
                          >
                            {difficulty}
                          </th>
                        ))}
                        <th className="px-2 text-right text-xs font-medium uppercase tracking-wide text-admin-muted-foreground">
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {topics.map((topic) => {
                        const rowTotal = DIFFICULTIES.reduce(
                          (total, difficulty) =>
                            total + paperCount(plan, topic, difficulty),
                          0,
                        );
                        return (
                          <tr key={topic}>
                            <th className="px-2 text-left text-sm font-medium">
                              {topic}
                            </th>
                            {DIFFICULTIES.map((difficulty) => {
                              const count = paperCount(plan, topic, difficulty);
                              const inBank = questions.filter(
                                (question) =>
                                  question.topic === topic &&
                                  question.difficulty === difficulty,
                              ).length;
                              const short = count > inBank;
                              return (
                                <td key={difficulty} className="px-1">
                                  <div
                                    role="group"
                                    aria-label={`${topic}, ${difficulty}: ${count} drawn, ${inBank} in the bank`}
                                    className={`flex items-center justify-between gap-1 rounded-xl border px-1.5 py-1.5 ${
                                      short
                                        ? "border-amber-300 bg-amber-50"
                                        : count > 0
                                          ? "border-admin-primary/30 bg-admin-primary/5"
                                          : "border-admin-border bg-admin-background"
                                    }`}
                                  >
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      className="size-9 shrink-0 px-0"
                                      disabled={count < 1}
                                      aria-label={`Draw one fewer ${difficulty} question from ${topic}`}
                                      onClick={() =>
                                        changeDraw(topic, difficulty, count - 1)
                                      }
                                    >
                                      <Minus className="size-4" />
                                    </Button>
                                    <span className="min-w-6 text-center text-base font-semibold tabular-nums">
                                      {count === 0 ? "—" : count}
                                    </span>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      className="size-9 shrink-0 px-0"
                                      disabled={
                                        count >= 20 ||
                                        askedNumber >= MAX_TEST_QUESTIONS
                                      }
                                      aria-label={`Draw one more ${difficulty} question from ${topic}`}
                                      onClick={() =>
                                        changeDraw(topic, difficulty, count + 1)
                                      }
                                    >
                                      <Plus className="size-4" />
                                    </Button>
                                  </div>
                                  <p
                                    className={`mt-1 text-center text-xs ${
                                      short
                                        ? "font-medium text-amber-700"
                                        : "text-admin-muted-foreground"
                                    }`}
                                  >
                                    {inBank} in bank
                                  </p>
                                </td>
                              );
                            })}
                            <td className="px-2 text-right text-sm font-semibold tabular-nums">
                              {rowTotal || "—"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {askedNumber < 1 || askedNumber > MAX_TEST_QUESTIONS ? (
                  <p className="text-sm text-red-600">{draftBlock}</p>
                ) : null}
                {paperGap ? (
                  <p className="text-sm text-amber-700">{paperGap}</p>
                ) : (
                  <p className="text-sm text-admin-muted-foreground">
                    The bank can fill every cell on this paper.
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="bank" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold">Question bank</h2>
                  <Badge variant="secondary">{questions.length}</Badge>
                </div>
                <p className="mt-1 text-sm text-admin-muted-foreground">
                  Every question the paper can draw from. Tag each one with an
                  ID, a topic, and a difficulty. Wrap mathematics in dollar
                  signs so it typesets, for example{" "}
                  <MathText text="$x^{2}+1$" />.
                </p>
              </div>
              <ButtonLock
                locked={questions.length >= MAX_QUESTION_BANK}
                reason={`A test can have at most ${MAX_QUESTION_BANK} questions.`}
              >
                <Button
                  type="button"
                  variant="outline"
                  disabled={questions.length >= MAX_QUESTION_BANK}
                  onClick={addQuestion}
                >
                  <Plus className="size-4" />
                  Add question
                </Button>
              </ButtonLock>
            </div>
            {fieldErrors.questions ? (
              <p className="text-sm text-red-600">{fieldErrors.questions}</p>
            ) : null}
            {questions.length === 0 ? (
              <AdminEmptyState
                title="Your first question starts here"
                description="Add a question and four answer options to begin building this test."
              >
                <ButtonLock
                  locked={questions.length >= MAX_QUESTION_BANK}
                  reason={`A test can have at most ${MAX_QUESTION_BANK} questions.`}
                >
                  <Button
                    type="button"
                    variant="outline"
                    disabled={questions.length >= MAX_QUESTION_BANK}
                    onClick={addQuestion}
                  >
                    <Plus className="size-4" />
                    Add question
                  </Button>
                </ButtonLock>
              </AdminEmptyState>
            ) : (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_16rem_11rem]">
                  <Input
                    value={bankQuery}
                    onChange={(event) => setBankQuery(event.target.value)}
                    placeholder="Search by ID or question"
                    aria-label="Search the question bank"
                  />
                  <select
                    value={bankTopic}
                    onChange={(event) => setBankTopic(event.target.value)}
                    aria-label="Filter by topic"
                    className={selectClass}
                  >
                    <option value="">All topics</option>
                    {TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                  <select
                    value={bankDifficulty}
                    onChange={(event) => setBankDifficulty(event.target.value)}
                    aria-label="Filter by difficulty"
                    className={selectClass}
                  >
                    <option value="">All difficulties</option>
                    {DIFFICULTIES.map((difficulty) => (
                      <option key={difficulty} value={difficulty}>
                        {difficulty}
                      </option>
                    ))}
                  </select>
                </div>
                {visibleQuestions.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-admin-border px-4 py-8 text-center text-sm text-admin-muted-foreground">
                    No questions match this filter.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {visibleQuestions.map(({ question, index }) => {
                      const open = openKey === question.key;
                      const complete =
                        question.prompt.trim() &&
                        question.options.every((option) => option.trim());
                      const promptError =
                        fieldErrors[`questions.${index}.prompt`] ||
                        (publishAttempted && !question.prompt.trim()
                          ? "Enter a question before publishing."
                          : "");
                      return (
                        <Card
                          key={question.key}
                          className={open ? "border-admin-primary/40" : ""}
                        >
                          <div className="flex items-center gap-1 px-2 py-1.5">
                            <Button
                              type="button"
                              variant="ghost"
                              onClick={() =>
                                setOpenKey(open ? null : question.key)
                              }
                              aria-expanded={open}
                              aria-controls={`question-panel-${question.key}`}
                              className="h-8 min-w-0 flex-1 justify-start px-1.5 text-left"
                            >
                              <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-admin-muted text-[11px] tabular-nums">
                                {String(index + 1).padStart(2, "0")}
                              </span>
                              <span className="min-w-0 flex-1 truncate text-sm font-medium">
                                {question.code ? `${question.code} · ` : ""}
                                {readableMath(question.prompt).trim() ||
                                  "Untitled question"}
                              </span>
                              <span
                                className={`shrink-0 text-[11px] ${complete ? "text-admin-muted-foreground" : "text-orange-700"}`}
                              >
                                {complete ? "Ready" : "Incomplete"}
                              </span>
                              <ChevronDown
                                className={`size-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
                              />
                            </Button>
                            <div className="flex shrink-0">
                              <ButtonLock
                                locked={index === 0}
                                reason="This question is already first."
                              >
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  aria-label={
                                    index === 0
                                      ? `Question ${index + 1} is already first`
                                      : `Move question ${index + 1} up`
                                  }
                                  onClick={() => moveQuestion(index, -1)}
                                  disabled={index === 0}
                                  className="size-8"
                                >
                                  <ChevronUp className="size-4" />
                                </Button>
                              </ButtonLock>
                              <ButtonLock
                                locked={index === questions.length - 1}
                                reason="This question is already last."
                              >
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  aria-label={
                                    index === questions.length - 1
                                      ? `Question ${index + 1} is already last`
                                      : `Move question ${index + 1} down`
                                  }
                                  onClick={() => moveQuestion(index, 1)}
                                  disabled={index === questions.length - 1}
                                  className="size-8"
                                >
                                  <ChevronDown className="size-4" />
                                </Button>
                              </ButtonLock>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Delete question ${index + 1}`}
                                className="size-8 text-admin-muted-foreground hover:text-red-600"
                                onClick={() => {
                                  const filled =
                                    question.code.trim() ||
                                    question.topic.trim() ||
                                    question.prompt.trim() ||
                                    question.explanation.trim() ||
                                    question.options.some((option) =>
                                      option.trim(),
                                    );
                                  if (!filled) {
                                    setQuestions((current) =>
                                      current.filter(
                                        (item) => item.key !== question.key,
                                      ),
                                    );
                                    return;
                                  }
                                  setPendingQuestion(question);
                                }}
                              >
                                <Trash2 className="size-4" />
                              </Button>
                            </div>
                          </div>
                          {open ? (
                            <CardContent
                              id={`question-panel-${question.key}`}
                              className="space-y-3 border-t border-admin-border p-3 sm:p-4"
                            >
                              <div className="grid gap-3 sm:grid-cols-3">
                                <div className="space-y-1.5">
                                  <Label
                                    htmlFor={`code-${question.key}`}
                                    className="text-xs"
                                  >
                                    ID
                                  </Label>
                                  <Input
                                    id={`code-${question.key}`}
                                    value={question.code}
                                    onChange={(event) =>
                                      updateQuestion(question.key, {
                                        code: event.target.value.toUpperCase(),
                                      })
                                    }
                                    onBlur={(event) =>
                                      commitTrimmed(event, (value) =>
                                        updateQuestion(question.key, {
                                          code: value.toUpperCase(),
                                        }),
                                      )
                                    }
                                    maxLength={20}
                                    placeholder="ALG-001"
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <Label
                                    htmlFor={`topic-${question.key}`}
                                    className="text-xs"
                                  >
                                    Topic
                                  </Label>
                                  <select
                                    id={`topic-${question.key}`}
                                    value={question.topic}
                                    onChange={(event) =>
                                      updateQuestion(question.key, {
                                        topic: event.target.value,
                                      })
                                    }
                                    className="flex h-11 w-full rounded-admin border border-admin-input bg-transparent px-3 text-sm shadow-sm focus-visible:border-admin-ring focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-admin-ring"
                                  >
                                    <option value="">Select a topic</option>
                                    {TOPICS.map((topic) => (
                                      <option key={topic} value={topic}>
                                        {topic}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div className="space-y-1.5">
                                  <Label
                                    htmlFor={`difficulty-${question.key}`}
                                    className="text-xs"
                                  >
                                    Difficulty
                                  </Label>
                                  <select
                                    id={`difficulty-${question.key}`}
                                    value={question.difficulty}
                                    onChange={(event) =>
                                      updateQuestion(question.key, {
                                        difficulty: event.target.value,
                                      })
                                    }
                                    className="flex h-11 w-full rounded-admin border border-admin-input bg-transparent px-3 text-sm shadow-sm focus-visible:border-admin-ring focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-admin-ring"
                                  >
                                    <option value="">
                                      Select a difficulty
                                    </option>
                                    {DIFFICULTIES.map((difficulty) => (
                                      <option
                                        key={difficulty}
                                        value={difficulty}
                                      >
                                        {difficulty}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                              <div className="space-y-1.5">
                                <Label
                                  htmlFor={`prompt-${question.key}`}
                                  className="text-xs"
                                >
                                  Question
                                </Label>
                                <Textarea
                                  id={`prompt-${question.key}`}
                                  value={question.prompt}
                                  onChange={(event) =>
                                    updateQuestion(question.key, {
                                      prompt: event.target.value,
                                    })
                                  }
                                  onBlur={(event) =>
                                    commitTrimmed(event, (value) =>
                                      updateQuestion(question.key, {
                                        prompt: value,
                                      }),
                                    )
                                  }
                                  rows={2}
                                  className="min-h-14 py-2 text-sm"
                                  maxLength={2000}
                                  placeholder="What is $x^{2} + 1$?"
                                  aria-invalid={Boolean(promptError)}
                                  aria-describedby={
                                    promptError
                                      ? `prompt-error-${question.key}`
                                      : undefined
                                  }
                                />
                                {promptError ? (
                                  <p
                                    id={`prompt-error-${question.key}`}
                                    className="text-xs text-red-600"
                                  >
                                    {promptError}
                                  </p>
                                ) : null}
                              </div>
                              <fieldset className="space-y-1.5">
                                <legend className="text-xs font-medium text-admin-muted-foreground">
                                  Answers · choose the correct one
                                </legend>
                                {question.options.map((option, optionIndex) => {
                                  const letter = String.fromCharCode(
                                    65 + optionIndex,
                                  );
                                  const correct =
                                    question.correctIndex === optionIndex;
                                  const optionError =
                                    fieldErrors[
                                      `questions.${index}.options.${optionIndex}`
                                    ] ||
                                    (publishAttempted && !option.trim()
                                      ? "Enter this answer option before publishing."
                                      : "");
                                  return (
                                    <div
                                      key={optionIndex}
                                      className="space-y-1"
                                    >
                                      <div
                                        className={`flex items-center gap-2 rounded-md px-2 py-1 ${correct ? "bg-admin-primary/5 ring-1 ring-admin-primary/30" : ""}`}
                                      >
                                        <input
                                          type="radio"
                                          name={`correct-${question.key}`}
                                          checked={correct}
                                          onChange={() =>
                                            updateQuestion(question.key, {
                                              correctIndex: optionIndex,
                                            })
                                          }
                                          aria-label={`Mark option ${letter} as correct for question ${index + 1}`}
                                          className="accent-orange-600 size-4 shrink-0 focus-visible:outline-admin-ring"
                                        />
                                        <Label
                                          htmlFor={`option-${question.key}-${optionIndex}`}
                                          className="w-4 shrink-0 text-xs text-admin-muted-foreground"
                                        >
                                          {letter}
                                        </Label>
                                        <Input
                                          id={`option-${question.key}-${optionIndex}`}
                                          value={option}
                                          onChange={(event) =>
                                            updateOption(
                                              question.key,
                                              optionIndex,
                                              event.target.value,
                                            )
                                          }
                                          onBlur={(event) =>
                                            commitTrimmed(event, (value) =>
                                              updateOption(
                                                question.key,
                                                optionIndex,
                                                value,
                                              ),
                                            )
                                          }
                                          maxLength={500}
                                          placeholder={`Answer ${letter}`}
                                          aria-invalid={Boolean(optionError)}
                                          aria-describedby={
                                            optionError
                                              ? `option-error-${question.key}-${optionIndex}`
                                              : undefined
                                          }
                                          className="h-9"
                                        />
                                        {correct ? (
                                          <span className="hidden shrink-0 text-[11px] text-admin-primary sm:inline">
                                            Correct
                                          </span>
                                        ) : null}
                                      </div>
                                      {optionError ? (
                                        <p
                                          id={`option-error-${question.key}-${optionIndex}`}
                                          className="pl-8 text-xs text-red-600"
                                        >
                                          {optionError}
                                        </p>
                                      ) : null}
                                    </div>
                                  );
                                })}
                              </fieldset>
                              <div className="space-y-1.5">
                                <Label
                                  htmlFor={`explanation-${question.key}`}
                                  className="text-xs"
                                >
                                  Explanation{" "}
                                  <span className="font-normal text-admin-muted-foreground">
                                    optional, visible only to admins
                                  </span>
                                </Label>
                                <Textarea
                                  id={`explanation-${question.key}`}
                                  value={question.explanation}
                                  onChange={(event) =>
                                    updateQuestion(question.key, {
                                      explanation: event.target.value,
                                    })
                                  }
                                  onBlur={(event) =>
                                    commitTrimmed(event, (value) =>
                                      updateQuestion(question.key, {
                                        explanation: value,
                                      }),
                                    )
                                  }
                                  rows={2}
                                  className="min-h-14 py-2 text-sm"
                                  maxLength={2000}
                                  placeholder="Why this answer is correct…"
                                />
                                {fieldErrors[
                                  `questions.${index}.explanation`
                                ] ? (
                                  <p className="text-xs text-red-600">
                                    {
                                      fieldErrors[
                                        `questions.${index}.explanation`
                                      ]
                                    }
                                  </p>
                                ) : null}
                              </div>
                              {containsMath(
                                [
                                  question.prompt,
                                  question.explanation,
                                  ...question.options,
                                ].join("\n"),
                              ) ? (
                                <div className="rounded-lg bg-admin-muted px-3 py-3">
                                  <p className="text-[11px] font-semibold uppercase tracking-wide text-admin-muted-foreground">
                                    Student view
                                  </p>
                                  <div className="mt-2 space-y-2 text-sm leading-relaxed">
                                    <MathText
                                      text={
                                        question.prompt.trim() || "Question"
                                      }
                                    />
                                    <ul className="space-y-1">
                                      {question.options.map(
                                        (option, optionIndex) => (
                                          <li
                                            key={optionIndex}
                                            className="flex items-start gap-2"
                                          >
                                            <span className="w-4 shrink-0 text-admin-muted-foreground">
                                              {String.fromCharCode(
                                                65 + optionIndex,
                                              )}
                                            </span>
                                            <MathText
                                              text={option.trim() || "—"}
                                            />
                                          </li>
                                        ),
                                      )}
                                    </ul>
                                    {question.explanation.trim() ? (
                                      <p className="text-admin-muted-foreground">
                                        <MathText text={question.explanation} />
                                      </p>
                                    ) : null}
                                  </div>
                                </div>
                              ) : null}
                            </CardContent>
                          ) : null}
                        </Card>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </fieldset>
      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-admin-border bg-admin-card/95 p-4 shadow-sm backdrop-blur">
        <div className="text-xs text-admin-muted-foreground">
          <p className="font-medium text-admin-foreground">
            {questions.length} in the bank
            {Number.isInteger(askedNumber) && askedNumber > 0
              ? ` · ${askedNumber} per student`
              : ""}
            {" · "}
            {published ? "Visible to students" : "Hidden from students"}
          </p>
          <p
            id="test-save-status"
            aria-live={error ? "off" : "polite"}
            className={`mt-1 max-w-lg ${error ? "text-red-600" : ""}`}
          >
            {saveStatus}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {exists ? (
            <Button
              type="button"
              variant="ghost"
              disabled={saving || deleting}
              onClick={() => setPendingDelete(true)}
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="size-4" />
              Delete test
            </Button>
          ) : null}
          <ButtonLock locked={saveLocked && !saving} reason={saveReason}>
            <Button
              type="button"
              variant="outline"
              onClick={() => void save(published)}
              disabled={saving || deleting}
              aria-describedby="test-save-status"
            >
              {pendingAction === "draft" ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              {saveLabel}
            </Button>
          </ButtonLock>
          <ButtonLock
            locked={publishLocked && !saving}
            reason={visibilityReason}
          >
            <Button
              type="button"
              variant={published ? "secondary" : "default"}
              onClick={() => void save(!published)}
              disabled={saving || deleting}
              aria-describedby="test-save-status"
            >
              {pendingAction === "visibility" ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              {visibilityLabel}
            </Button>
          </ButtonLock>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingQuestion)}
        title="Delete question"
        message="Remove this question from the test? Save the test afterward to keep the change."
        confirmLabel="Delete question"
        onClose={() => setPendingQuestion(null)}
        onConfirm={() => {
          if (!pendingQuestion) return;
          setQuestions((current) =>
            current.filter((item) => item.key !== pendingQuestion.key),
          );
          setPendingQuestion(null);
        }}
      />
      <ConfirmDialog
        open={pendingDelete}
        title="Delete Scholarship Test"
        confirmLabel="Delete test"
        message="Delete this test? Student submissions that were already received will stay available."
        busy={deleting}
        onClose={() => {
          if (!deleting) setPendingDelete(false);
        }}
        onConfirm={() => {
          void confirmDelete();
        }}
      />
      <UnsavedChangesDialog
        open={unsaved.leaveOpen}
        onStay={unsaved.stay}
        onLeave={unsaved.leave}
      />
    </div>
  );
}
