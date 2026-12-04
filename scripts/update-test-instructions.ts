/**
 * Store four bullet instructions on every diagnostic test.
 *
 *   pnpm update-test-instructions
 *
 * Requires MONGODB_URI in `.env.local` or the environment.
 * Re-running replaces each test's instructions with these four points.
 */

import { resolve } from "path";
import dotenv from "dotenv";

dotenv.config({ path: resolve(process.cwd(), ".env.local") });
dotenv.config({ path: resolve(process.cwd(), ".env") });

import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

const coverageByTitle: Record<string, string> = {
  "AP Precalculus diagnostic":
    "Questions cover polynomial, exponential, trigonometric, polar, parametric, vector, and matrix functions.",
  "AP Calculus AB diagnostic":
    "Questions cover limits, derivatives, integrals, differential equations, and applications.",
  "AP Calculus BC diagnostic":
    "Questions cover parametric and polar curves, vectors, series, and the rest of the BC course.",
  "Algebra diagnostic":
    "Questions cover equations, functions, lines, exponentials, quadratics, and linear models.",
  "Find your starting course":
    "Questions are mixed from Algebra, AP Precalculus, AP Calculus AB, and AP Calculus BC.",
};

type StoredTest = {
  _id: mongoose.Types.ObjectId;
  title?: string;
  instructions?: unknown;
  timeLimitMinutes?: number;
  questions?: unknown[];
};

function fail(message: string): never {
  throw new Error(message);
}

function coverageFor(title: string, current: unknown) {
  const known = coverageByTitle[title];
  if (known) return known;

  const text = Array.isArray(current)
    ? current.filter((item) => typeof item === "string").join(" ")
    : typeof current === "string"
      ? current
      : "";
  const match = text.match(/Questions\s+(?:cover|are)\s+[^.]+\./i);
  if (match) return match[0].replace(/\s+/g, " ").trim();
  return "Questions check what you already know before the course begins.";
}

function fourInstructions(test: StoredTest) {
  const count = Array.isArray(test.questions) ? test.questions.length : 0;
  const minutes =
    typeof test.timeLimitMinutes === "number" ? test.timeLimitMinutes : 0;
  const questionLabel = count === 1 ? "question" : "questions";
  const minuteLabel = minutes === 1 ? "minute" : "minutes";
  const timing =
    count > 0 && minutes > 0
      ? `Answer ${count} multiple-choice ${questionLabel} in ${minutes} ${minuteLabel}.`
      : count > 0
        ? `Answer ${count} multiple-choice ${questionLabel}.`
        : "Answer every multiple-choice question.";

  return [
    timing,
    "A calculator is not required.",
    "Choose one answer for each question. The test submits when the countdown ends.",
    coverageFor(test.title ?? "", test.instructions),
  ];
}

async function main() {
  if (
    !MONGODB_URI ||
    (!MONGODB_URI.startsWith("mongodb://") &&
      !MONGODB_URI.startsWith("mongodb+srv://"))
  ) {
    fail(
      "MONGODB_URI is missing. Add it to .env.local or the process environment.",
    );
  }

  await mongoose.connect(MONGODB_URI);
  const db = mongoose.connection.db;
  if (!db) fail("Could not open the database.");

  const tests = await db
    .collection<StoredTest>("diagnostictests")
    .find({})
    .toArray();

  if (tests.length === 0) {
    console.log("No diagnostic tests found.");
    await mongoose.disconnect();
    return;
  }

  for (const test of tests) {
    const instructions = fourInstructions(test);
    await db.collection<StoredTest>("diagnostictests").updateOne(
      { _id: test._id },
      {
        $set: {
          instructions,
          updatedAt: new Date(),
        },
      },
    );
    console.log(`Updated ${test.title ?? "Untitled test"}`);
    for (const point of instructions) console.log(`  - ${point}`);
  }

  await mongoose.disconnect();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
