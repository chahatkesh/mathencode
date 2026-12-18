import { type NextRequest, NextResponse } from "next/server";
import { ensureDb } from "~/lib/mongodb";
import {
  parseWhatsAppNumber,
  uniqueMentorshipSubjects,
} from "~/lib/mentorship-request";
import {
  formatContactNumber,
  mentorshipMessage,
  mentorshipRequestSchema,
  normalizeStudentName,
} from "~/lib/validations";
import FormSubmission from "~/models/form-submission";

export async function POST(request: NextRequest) {
  try {
    await ensureDb("mentorship-request");

    const body = await request.json();
    const parsed = mentorshipRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message ?? "Check the form and try again.",
        },
        { status: 400 },
      );
    }

    const phone = parseWhatsAppNumber(parsed.data.contactNumber);
    if (typeof phone === "string") {
      return NextResponse.json(
        { success: false, message: phone },
        { status: 400 },
      );
    }

    const sourceCourse = parsed.data.sourceCourse.replace(/\s+/g, " ").trim();
    const name = normalizeStudentName(parsed.data.name);
    const subjects = uniqueMentorshipSubjects(parsed.data.subjects);
    const grade = parsed.data.grade.trim().replace(/\s+/g, " ");
    const goals = parsed.data.goals.trim();
    const availability = parsed.data.availability.trim();
    const expectations = parsed.data.expectations.trim();
    const contact =
      phone.status === "ok"
        ? {
            contactNumber: formatContactNumber(
              phone.countryCode,
              phone.national,
            ),
            countryCode: phone.countryCode,
            country: phone.country,
          }
        : { contactNumber: "", countryCode: "", country: "" };
    await FormSubmission.create({
      name,
      email: parsed.data.email.trim(),
      ...contact,
      timezone: parsed.data.timezone.trim(),
      message: mentorshipMessage({
        ...parsed.data,
        subjects,
        grade,
        goals,
        availability,
        expectations,
        sourceCourse,
      }),
      goals,
      expectations,
      subjects,
      grade,
      availability,
      sourceCourse,
      kind: "mentorship",
      isRead: false,
      contacted: false,
    });

    return NextResponse.json(
      { success: true, message: "Mentorship request submitted" },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error saving mentorship request:", error);
    return NextResponse.json(
      { success: false, message: "Server error occurred" },
      { status: 500 },
    );
  }
}
