/**
 * Typeset the Scholarship Test bank.
 *
 * Questions are stored as prose with mathematics wrapped in `$...$`.
 * Re-running is safe. A question is rewritten when its prompt is still the
 * original sentence, or already the math version and the wording differs.
 *
 *   pnpm update-scholarship-math
 */

import { resolve } from "path";
import dotenv from "dotenv";

dotenv.config({ path: resolve(process.cwd(), ".env.local") });
dotenv.config({ path: resolve(process.cwd(), ".env") });

import mongoose from "mongoose";
import { scholarshipQuestionMath } from "../src/data/scholarship-questions";

const MONGODB_URI = process.env.MONGODB_URI;

type StoredQuestion = {
  prompt?: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
};

type StoredTest = {
  _id: mongoose.Types.ObjectId;
  title?: string;
  questions?: StoredQuestion[];
};

function fail(message: string): never {
  throw new Error(message);
}

function sameOptions(current: string[], next: readonly string[]) {
  return (
    current.length === next.length &&
    current.every((option, index) => option === next[index])
  );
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
    .find({ scope: "common" })
    .toArray();

  if (tests.length === 0) {
    console.log("No scholarship test found.");
    await mongoose.disconnect();
    return;
  }

  const byPrompt = new Map<string, (typeof scholarshipQuestionMath)[number]>();
  for (const question of scholarshipQuestionMath) {
    byPrompt.set(question.match, question);
    byPrompt.set(question.prompt, question);
  }

  for (const test of tests) {
    const questions = test.questions ?? [];
    const matched = new Set<string>();
    let changed = 0;
    const nextQuestions = questions.map((question) => {
      const spec = byPrompt.get(question.prompt ?? "");
      if (!spec) return question;
      matched.add(spec.match);
      const explanation = question.explanation ?? "";
      if (
        question.prompt === spec.prompt &&
        explanation === spec.explanation &&
        sameOptions(question.options, spec.options)
      ) {
        return question;
      }
      changed += 1;
      return {
        ...question,
        prompt: spec.prompt,
        options: [...spec.options],
        explanation: spec.explanation,
      };
    });

    const missed = scholarshipQuestionMath.filter(
      (question) => !matched.has(question.match),
    );
    if (missed.length > 0) {
      const known = new Set(byPrompt.keys());
      console.error(
        `${test.title ?? "Scholarship Test"} is missing ${missed.length} expected questions.`,
      );
      for (const question of missed) {
        console.error(`  - ${question.match}`);
      }
      for (const question of questions) {
        if (!known.has(question.prompt ?? "")) {
          console.error(`  stored: ${question.prompt ?? ""}`);
        }
      }
      fail("Left the test unchanged.");
    }

    if (changed === 0) {
      console.log(
        `${test.title ?? "Scholarship Test"} already uses math markup.`,
      );
      continue;
    }

    await db
      .collection<StoredTest>("diagnostictests")
      .updateOne(
        { _id: test._id },
        { $set: { questions: nextQuestions, updatedAt: new Date() } },
      );
    console.log(
      `Updated ${changed} questions on ${test.title ?? "Scholarship Test"}.`,
    );
  }

  await mongoose.disconnect();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  void mongoose.disconnect().finally(() => {
    process.exit(1);
  });
});
