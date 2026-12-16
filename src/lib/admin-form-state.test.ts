import assert from "node:assert/strict";
import test from "node:test";
import {
  courseSaveBlocked,
  courseSnapshot,
  normalizeWholeNumber,
  testDraftSaveBlocked,
  testSnapshot,
} from "./admin-form-state";

const course = {
  title: "Algebra",
  description: "Foundations",
  startDate: "2026-09-01",
  topics: ["Equations"],
};

test("course edits that do not change the stored course stay clean", () => {
  assert.equal(normalizeWholeNumber("05"), "5");
  assert.equal(normalizeWholeNumber(""), "");
  assert.equal(
    courseSnapshot(course),
    courseSnapshot({
      ...course,
      title: "  Algebra  ",
      description: "Foundations ",
      topics: [" Equations ", "   "],
    }),
  );
  assert.notEqual(
    courseSnapshot(course),
    courseSnapshot({ ...course, title: "Geometry" }),
  );
  assert.notEqual(
    courseSnapshot(course),
    courseSnapshot({ ...course, topics: [] }),
  );
  assert.notEqual(
    courseSnapshot(course),
    courseSnapshot({ ...course, enrolling: true }),
  );
  assert.notEqual(
    courseSnapshot(course),
    courseSnapshot({ ...course, category: "SAT" }),
  );
  assert.equal(
    courseSnapshot(course),
    courseSnapshot({ ...course, category: "" }),
  );
});

test("course save explains which required detail is missing", () => {
  assert.match(courseSaveBlocked({ ...course, title: "  " }), /Course name/);
  assert.match(
    courseSaveBlocked({ ...course, description: "" }),
    /Description/,
  );
  assert.match(
    courseSaveBlocked({ ...course, startDate: "2026-02-31" }),
    /start date/,
  );
  assert.equal(courseSaveBlocked(course), "");
  assert.equal(courseSaveBlocked({ ...course, startDate: "", topics: [] }), "");
});

const testDraft = {
  title: "Placement",
  instructions: ["Read carefully"],
  timeLimitMinutes: "20",
  questionsPerAttempt: "10",
  published: false,
  questions: [
    {
      prompt: "2 + 2",
      options: ["1", "2", "3", "4"],
      correctIndex: 3,
      explanation: "",
    },
  ],
};

test("test drafts ignore surrounding spaces and leading zeroes", () => {
  assert.equal(
    testSnapshot(testDraft),
    testSnapshot({
      ...testDraft,
      title: " Placement ",
      instructions: ["Read carefully  ", "   "],
      timeLimitMinutes: "020",
      questionsPerAttempt: "010",
      questions: [
        {
          prompt: " 2 + 2 ",
          options: ["1", "2", "3", "4 "],
          correctIndex: 3,
          explanation: " ",
        },
      ],
    }),
  );
  assert.notEqual(
    testSnapshot(testDraft),
    testSnapshot({
      ...testDraft,
      questions: [
        ...testDraft.questions,
        {
          prompt: "",
          options: ["", "", "", ""],
          correctIndex: 0,
          explanation: "",
        },
      ],
    }),
  );
  assert.notEqual(
    testSnapshot(testDraft),
    testSnapshot({
      ...testDraft,
      questions: [{ ...testDraft.questions[0], correctIndex: 0 }],
    }),
  );
});

test("test save stays blocked until title, time, and question count can be stored", () => {
  assert.match(
    testDraftSaveBlocked({
      title: "",
      timeLimitMinutes: "",
      questionsPerAttempt: "",
    }),
    /title/,
  );
  assert.match(
    testDraftSaveBlocked({
      title: "Placement",
      timeLimitMinutes: "",
      questionsPerAttempt: "10",
    }),
    /time limit/,
  );
  assert.match(
    testDraftSaveBlocked({
      title: "Placement",
      timeLimitMinutes: "181",
      questionsPerAttempt: "10",
    }),
    /time limit/,
  );
  assert.match(
    testDraftSaveBlocked({
      title: "Placement",
      timeLimitMinutes: "20",
      questionsPerAttempt: "",
    }),
    /questions/,
  );
  assert.match(
    testDraftSaveBlocked({
      title: "Placement",
      timeLimitMinutes: "20",
      questionsPerAttempt: "81",
    }),
    /questions/,
  );
  assert.equal(
    testDraftSaveBlocked({
      title: " Placement ",
      timeLimitMinutes: "020",
      questionsPerAttempt: "010",
    }),
    "",
  );
});
