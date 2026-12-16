/**
 * Delete course-specific diagnostic tests, attempts, and submissions.
 * The Scholarship Test (scope: "common") is kept.
 *
 *   pnpm exec tsx scripts/clear-course-diagnostics.ts
 */

import { resolve } from "path";
import dotenv from "dotenv";

dotenv.config({ path: resolve(process.cwd(), ".env.local") });
dotenv.config({ path: resolve(process.cwd(), ".env") });

import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;
const COLLECTIONS = [
  "diagnostictests",
  "diagnosticattempts",
  "diagnosticsubmissions",
] as const;

const courseFilter = { scope: { $ne: "common" } };

function fail(message: string): never {
  throw new Error(message);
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

  for (const name of COLLECTIONS) {
    const collection = db.collection(name);
    const doomed = await collection
      .find(courseFilter)
      .project({ scope: 1, title: 1, courseTitle: 1, testTitle: 1, course: 1 })
      .toArray();
    console.log(`${name}: removing ${doomed.length}`);
    for (const doc of doomed) {
      const label =
        (typeof doc.title === "string" && doc.title) ||
        (typeof doc.testTitle === "string" && doc.testTitle) ||
        (typeof doc.courseTitle === "string" && doc.courseTitle) ||
        String(doc._id);
      console.log(
        `  - ${label} (scope: ${typeof doc.scope === "string" ? doc.scope : "unset"})`,
      );
    }
    const deleted = await collection.deleteMany(courseFilter);
    const unset = await collection.updateMany(
      { course: { $exists: true } },
      { $unset: { course: "" } },
    );
    console.log(
      `${name}: deleted ${deleted.deletedCount}, cleared course field on ${unset.modifiedCount}`,
    );

    const indexes = await collection.indexes();
    for (const index of indexes) {
      if (
        !index.key ||
        !Object.prototype.hasOwnProperty.call(index.key, "course")
      ) {
        continue;
      }
      if (!index.name) continue;
      await collection.dropIndex(index.name);
      console.log(`${name}: dropped index ${index.name}`);
    }
  }

  const kept = await db
    .collection("diagnostictests")
    .find({ scope: "common" })
    .project({ title: 1, published: 1 })
    .toArray();
  console.log(
    `Scholarship Test documents kept: ${kept.length}${
      kept.length
        ? ` (${kept
            .map((test) =>
              typeof test.title === "string" ? test.title : "Untitled",
            )
            .join(", ")})`
        : ""
    }`,
  );

  await mongoose.disconnect();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
