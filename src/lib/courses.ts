import "server-only";
import mongoose from "mongoose";
import { cache } from "react";
import { isReadyTest } from "~/lib/diagnostic-eval";
import { ensureDb } from "~/lib/mongodb";
import { slugIssue, slugifyTitle } from "~/lib/slug";
import { toObjectId } from "~/lib/object-id";
import { courseDateFromInput, courseDateToInput } from "~/lib/course-format";
import { revalidatePublicCatalog } from "~/lib/catalog-cache";
import { RequestError } from "~/lib/request-error";
import type { CourseInput } from "~/lib/validations";
import Course from "~/models/course";
import DiagnosticAttempt from "~/models/diagnostic-attempt";
import DiagnosticSubmission from "~/models/diagnostic-submission";
import DiagnosticTest from "~/models/diagnostic-test";
import type { CoursePricing } from "~/lib/course-pricing";
import type { AdminCourse, MarketingCourse } from "~/types";

type StoredPricing = {
  listPrice?: number;
  foundingPrice?: number;
  instalments?: number;
  periodLabel?: string;
  priceNote?: string;
  foundingSeats?: number;
  badges?: string[];
  included?: string[];
};

type CourseLike = {
  _id: { toString(): string };
  publicId: number;
  slug?: string;
  title: string;
  description?: string;
  startDate?: Date | string | null;
  topics?: string[];
  batchSize: number;
  enrolling?: boolean;
  pricing?: StoredPricing | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
};

function iso(value?: Date | string) {
  if (!value) return new Date(0).toISOString();
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime())
    ? new Date(0).toISOString()
    : date.toISOString();
}

function lines(values?: string[]) {
  return (values ?? []).map((value) => value.trim()).filter(Boolean);
}

function toPricing(pricing?: StoredPricing | null): CoursePricing | null {
  const listPrice = pricing?.listPrice;
  const foundingPrice = pricing?.foundingPrice;
  const instalments = pricing?.instalments;
  const foundingSeats = pricing?.foundingSeats;
  const periodLabel = pricing?.periodLabel?.trim();
  const priceNote = pricing?.priceNote?.trim();
  if (
    !Number.isInteger(listPrice) ||
    !Number.isInteger(foundingPrice) ||
    !Number.isInteger(instalments) ||
    !Number.isInteger(foundingSeats) ||
    !periodLabel ||
    !priceNote ||
    listPrice === undefined ||
    foundingPrice === undefined ||
    instalments === undefined ||
    foundingSeats === undefined
  ) {
    return null;
  }
  return {
    listPrice,
    foundingPrice,
    instalments,
    periodLabel,
    priceNote,
    foundingSeats,
    badges: lines(pricing?.badges),
    included: lines(pricing?.included),
  };
}

function toMarketing(
  course: CourseLike,
  hasDiagnosticTest: boolean,
): MarketingCourse {
  return {
    id: course._id.toString(),
    publicId: course.publicId,
    slug: course.slug ?? "",
    title: course.title,
    description: course.description?.trim() ?? "",
    startDate: courseDateToInput(course.startDate),
    topics: (course.topics ?? []).map((topic) => topic.trim()).filter(Boolean),
    batchSize: course.batchSize,
    enrolling: course.enrolling === true,
    pricing: toPricing(course.pricing),
    hasDiagnosticTest,
  };
}

function toAdmin(course: CourseLike, hasDiagnosticTest = false): AdminCourse {
  return {
    ...toMarketing(course, hasDiagnosticTest),
    createdAt: iso(course.createdAt),
    updatedAt: iso(course.updatedAt),
  };
}

function courseFields(input: CourseInput) {
  return {
    title: input.title,
    description: input.description,
    startDate: courseDateFromInput(input.startDate),
    topics: input.topics,
    batchSize: input.batchSize,
    enrolling: input.enrolling,
    pricing: input.pricing,
  };
}

let slugPromise: Promise<void> | null = null;

async function allocateSlug(title: string, exceptId?: string) {
  const base = slugifyTitle(title).slice(0, 60).replace(/-+$/g, "");
  let suffix = 2;
  let candidate = slugIssue(base) === null ? base : "course";

  while (slugIssue(candidate)) {
    candidate = `course-${suffix}`;
    suffix += 1;
  }

  while (true) {
    const existing = await Course.findOne({ slug: candidate }).select("_id");
    if (!existing || (exceptId && String(existing._id) === exceptId)) {
      return candidate;
    }
    candidate = `${base || "course"}-${suffix}`;
    suffix += 1;
  }
}

async function backfillCourseSlugs() {
  const courses = await Course.find().sort({ publicId: 1 });
  for (const course of courses) {
    if (course.slug && slugIssue(course.slug) === null) continue;
    course.slug = await allocateSlug(course.title, String(course._id));
    await course.save();
  }
}

export function ensureCourseSlugs() {
  if (!slugPromise) {
    slugPromise = backfillCourseSlugs().catch((error) => {
      slugPromise = null;
      throw error;
    });
  }
  return slugPromise;
}

export async function findCourseBySlug(slug: string) {
  await ensureCourseSlugs();
  if (!slug || slugIssue(slug)) return null;
  return Course.findOne({ slug });
}

export async function findCourseByParam(param: string) {
  await ensureCourseSlugs();
  const bySlug = await Course.findOne({ slug: param });
  if (bySlug) return bySlug;
  const id = toObjectId(param);
  if (!id) return null;
  return Course.findById(id);
}

async function readyCourseIds(courseIds: mongoose.Types.ObjectId[]) {
  if (courseIds.length === 0) return new Set<string>();

  const tests = await DiagnosticTest.find({
    published: true,
    course: { $in: courseIds },
  })
    .select(
      "course published timeLimitMinutes questions.prompt questions.options questions.correctIndex",
    )
    .lean();

  return new Set(
    tests
      .filter((test) => isReadyTest(test))
      .map((test) => String(test.course)),
  );
}

export async function getMarketingCourses(): Promise<{
  ok: boolean;
  courses: MarketingCourse[];
}> {
  try {
    await ensureDb("marketing-courses");
    await ensureCourseSlugs();
    const courses = await Course.find()
      .sort({ publicId: 1 })
      .lean<CourseLike[]>();
    const ready = await readyCourseIds(
      courses.map(
        (course) => new mongoose.Types.ObjectId(course._id.toString()),
      ),
    );
    return {
      ok: true,
      courses: courses.map((course) =>
        toMarketing(course, ready.has(course._id.toString())),
      ),
    };
  } catch (error) {
    console.error("Failed to load marketing courses", error);
    return { ok: false, courses: [] };
  }
}

export const getPublicCourse = cache(async function getPublicCourse(
  param: string,
): Promise<
  | { status: "ok"; course: MarketingCourse }
  | { status: "missing" }
  | { status: "error" }
> {
  try {
    await ensureDb("public-course");
    await ensureCourseSlugs();
    const course = await findCourseBySlug(param);
    if (!course) return { status: "missing" };
    const ready = await readyCourseIds([course._id]);
    return {
      status: "ok",
      course: toMarketing(
        course.toObject() as CourseLike,
        ready.has(String(course._id)),
      ),
    };
  } catch (error) {
    console.error("Failed to load course", error);
    return { status: "error" };
  }
});

export async function listIndexableCourses(): Promise<
  { slug: string; updatedAt: Date }[]
> {
  try {
    await ensureDb("seo-courses");
    await ensureCourseSlugs();
    const courses = await Course.find()
      .select("slug updatedAt")
      .lean<Array<{ slug?: string; updatedAt?: Date }>>();
    return courses.flatMap((course) =>
      course.slug
        ? [{ slug: course.slug, updatedAt: course.updatedAt ?? new Date() }]
        : [],
    );
  } catch (error) {
    console.error("Failed to list courses for sitemap", error);
    return [];
  }
}

export async function listAdminCourses() {
  await ensureDb("admin-courses");
  const courses = await Course.find()
    .sort({ publicId: 1 })
    .lean<CourseLike[]>();
  const ready = await readyCourseIds(
    courses.map((course) => new mongoose.Types.ObjectId(course._id.toString())),
  );
  return courses.map((course) =>
    toAdmin(course, ready.has(course._id.toString())),
  );
}

export async function getAdminCourse(param: string) {
  await ensureDb("admin-course");
  await ensureCourseSlugs();
  const course = await findCourseByParam(param);
  if (!course) return null;
  const ready = await readyCourseIds([course._id]);
  return toAdmin(
    course.toObject() as CourseLike,
    ready.has(String(course._id)),
  );
}

async function clearOtherEnrollments(
  courseId: mongoose.Types.ObjectId,
  enrolling: boolean,
) {
  if (!enrolling) return;
  await Course.updateMany(
    { _id: { $ne: courseId } },
    { $set: { enrolling: false } },
  );
}

async function allocatePublicId() {
  const latest = await Course.findOne()
    .sort({ publicId: -1 })
    .select("publicId")
    .lean<{ publicId: number }>();
  return (latest?.publicId ?? 0) + 1;
}

export async function createCourse(input: CourseInput) {
  await ensureDb("create-course");
  await ensureCourseSlugs();
  const slug = await allocateSlug(input.title);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const course = await Course.create({
        publicId: await allocatePublicId(),
        slug,
        ...courseFields(input),
      });
      await clearOtherEnrollments(course._id, input.enrolling);
      revalidatePublicCatalog();
      return toAdmin(course.toObject() as CourseLike);
    } catch (error) {
      const duplicate =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code?: unknown }).code === 11000;
      if (duplicate && attempt < 2) continue;
      throw error;
    }
  }

  throw new RequestError("Could not save the course. Try again.", 500);
}

export async function updateCourse(param: string, input: CourseInput) {
  await ensureDb("update-course");
  await ensureCourseSlugs();
  const course = await findCourseByParam(param);
  if (!course) return null;
  course.set({
    ...courseFields(input),
    slug: await allocateSlug(input.title, String(course._id)),
  });
  await course.save();
  await clearOtherEnrollments(course._id, input.enrolling);
  revalidatePublicCatalog();
  return toAdmin(course.toObject() as CourseLike);
}

export async function deleteCourse(param: string) {
  await ensureDb("delete-course");
  const course = await findCourseByParam(param);
  if (!course) return false;

  const submissions = await DiagnosticSubmission.countDocuments({
    course: course._id,
  });
  if (submissions > 0) {
    throw new RequestError(
      "This course has student submissions and cannot be deleted.",
      409,
    );
  }

  await DiagnosticTest.deleteOne({ course: course._id });
  await DiagnosticAttempt.deleteMany({ course: course._id });
  await course.deleteOne();
  revalidatePublicCatalog();
  return true;
}
