import "server-only";
import type mongoose from "mongoose";
import { COUNTRY_CODES } from "~/data/countries";
import { inboxWindow } from "~/lib/inbox-page";
import { ensureDb } from "~/lib/mongodb";
import { isValidPhoneInput } from "~/lib/phone-input";
import { isKnownTimeZone } from "~/lib/time-zones";
import { waitlistSchema } from "~/lib/validations";
import Course from "~/models/course";
import WaitlistEntry from "~/models/waitlist-entry";

export type WaitlistInterest = {
  courseId: string;
  courseTitle: string;
  courseSlug: string;
  count: number;
};

export type WaitlistRecord = {
  id: string;
  courseTitle: string;
  name: string;
  email: string;
  contactNumber: string;
  country: string;
  timezone: string;
  preferredTime: string;
  createdAt: string;
};

type WaitlistResult =
  { ok: true } | { ok: false; status: number; message: string };

function emailKey(email: string) {
  return email.trim().toLowerCase();
}

export async function joinWaitlist(input: unknown): Promise<WaitlistResult> {
  const parsed = waitlistSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      message:
        parsed.error.issues[0]?.message ?? "Check the form and try again.",
    };
  }

  const data = parsed.data;
  const country = COUNTRY_CODES.find(
    (option) =>
      option.name === data.country && option.code === data.countryCode,
  );
  if (!country) {
    return { ok: false, status: 400, message: "Select your country." };
  }
  if (!isValidPhoneInput(data.contactNumber, data.countryCode)) {
    return {
      ok: false,
      status: 400,
      message: "Enter a valid phone number without the country code.",
    };
  }
  if (!isKnownTimeZone(data.timezone)) {
    return { ok: false, status: 400, message: "Select your timezone." };
  }

  await ensureDb("join-waitlist");
  const course = await Course.findOne({ slug: data.courseSlug });
  if (!course) {
    return { ok: false, status: 404, message: "This course is not available." };
  }
  if (course.enrolling) {
    return {
      ok: false,
      status: 400,
      message:
        "This course is open now. Take the Scholarship Test to reserve a seat.",
    };
  }

  const key = emailKey(data.email);
  const existing = await WaitlistEntry.exists({
    courseId: course._id,
    emailKey: key,
  });
  if (existing) {
    return {
      ok: false,
      status: 409,
      message: "You're already on the waitlist for this course.",
    };
  }

  try {
    await WaitlistEntry.create({
      courseId: course._id,
      courseSlug: course.slug ?? data.courseSlug,
      courseTitle: course.title,
      name: data.name.replace(/\s+/g, " "),
      email: data.email.trim(),
      emailKey: key,
      contactNumber: `${data.countryCode} ${data.contactNumber.replace(/\D/g, "")}`,
      countryCode: data.countryCode,
      country: country.name,
      timezone: data.timezone.trim(),
      preferredTime: data.preferredTime.replace(/\s+/g, " "),
    });
  } catch (error) {
    const duplicate =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: unknown }).code === 11000;
    if (duplicate) {
      return {
        ok: false,
        status: 409,
        message: "You're already on the waitlist for this course.",
      };
    }
    throw error;
  }

  return { ok: true };
}

export async function loadWaitlist(requestedPage: number, courseSlug = "") {
  await ensureDb("admin-waitlist");
  const grouped = await WaitlistEntry.aggregate<{
    _id: mongoose.Types.ObjectId;
    courseTitle: string;
    courseSlug: string;
    count: number;
  }>([
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: "$courseId",
        courseTitle: { $first: "$courseTitle" },
        courseSlug: { $first: "$courseSlug" },
        count: { $sum: 1 },
      },
    },
  ]);

  const courses = await Course.find({
    _id: { $in: grouped.map((item) => item._id) },
  })
    .select("title slug")
    .lean<
      Array<{ _id: mongoose.Types.ObjectId; title: string; slug?: string }>
    >();
  const current = new Map(
    courses.map((course) => [course._id.toString(), course]),
  );

  const interest: WaitlistInterest[] = grouped
    .map((item) => {
      const course = current.get(item._id.toString());
      return {
        courseId: item._id.toString(),
        courseTitle: course?.title || item.courseTitle,
        courseSlug: course?.slug || item.courseSlug,
        count: item.count,
      };
    })
    .sort(
      (a, b) => b.count - a.count || a.courseTitle.localeCompare(b.courseTitle),
    );

  const selected = courseSlug
    ? interest.find((item) => item.courseSlug === courseSlug)
    : undefined;
  const total = selected
    ? selected.count
    : interest.reduce((sum, item) => sum + item.count, 0);
  const window = inboxWindow(total, requestedPage);
  const entries = await WaitlistEntry.find(
    selected ? { courseId: selected.courseId } : {},
  )
    .sort({ createdAt: -1 })
    .skip(window.skip)
    .limit(window.pageSize)
    .lean<
      Array<{
        _id: { toString(): string };
        courseId: mongoose.Types.ObjectId;
        courseTitle: string;
        name: string;
        email: string;
        contactNumber: string;
        country: string;
        timezone: string;
        preferredTime: string;
        createdAt?: Date;
      }>
    >();

  const titles = new Map(
    interest.map((item) => [item.courseId, item.courseTitle]),
  );

  return {
    interest,
    selectedSlug: selected?.courseSlug ?? "",
    page: window.page,
    pageSize: window.pageSize,
    total: window.total,
    pageCount: window.pageCount,
    entries: entries.map((entry) => ({
      id: entry._id.toString(),
      courseTitle: titles.get(entry.courseId.toString()) || entry.courseTitle,
      name: entry.name,
      email: entry.email,
      contactNumber: entry.contactNumber,
      country: entry.country,
      timezone: entry.timezone,
      preferredTime: entry.preferredTime,
      createdAt: (entry.createdAt ?? new Date(0)).toISOString(),
    })),
  };
}
