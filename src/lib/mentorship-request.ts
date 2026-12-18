import { COUNTRY_CODES } from "~/data/countries";
import {
  MENTORSHIP_SUBJECTS,
  type MentorshipSubject,
} from "~/data/mentorship-subjects";
import { isKnownTimeZone } from "~/lib/time-zones";

const SUBJECTS = new Set<string>(MENTORSHIP_SUBJECTS);
const WHATSAPP_PREFERRED = ["US", "IN", "GB", "CA", "AU", "AE", "SG"];

export type MentorshipDraft = {
  name: string;
  email: string;
  subjects: string[];
  grade: string;
  goals: string;
  availability: string;
  timezone: string;
  contactNumber: string;
};

export type MentorshipField = keyof MentorshipDraft;

export type ParsedWhatsApp =
  | { status: "empty" }
  | {
      status: "ok";
      country: string;
      countryCode: string;
      national: string;
    };

export function parseWhatsAppNumber(raw: string): ParsedWhatsApp | string {
  const trimmed = raw.trim();
  if (!trimmed) return { status: "empty" };
  if (!trimmed.startsWith("+")) {
    return "Include the country code, like +1 555 123 4567";
  }

  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    return "Enter a valid WhatsApp number";
  }

  const matches = COUNTRY_CODES.filter((country) =>
    digits.startsWith(country.code.slice(1)),
  ).sort((left, right) => right.code.length - left.code.length);
  const best = matches[0];
  if (!best) return "Enter a valid WhatsApp number";

  const sameLength = matches.filter(
    (country) => country.code.length === best.code.length,
  );
  const preferred =
    WHATSAPP_PREFERRED.map((id) =>
      sameLength.find((country) => country.country === id),
    ).find((country) => country) ?? sameLength[0];
  if (!preferred) return "Enter a valid WhatsApp number";

  const national = digits.slice(preferred.code.length - 1);
  const codeDigits = preferred.code.replace(/\D/g, "");
  if (
    national.length < 6 ||
    national.length > 14 ||
    codeDigits.length + national.length > 15
  ) {
    return "Enter a valid WhatsApp number";
  }

  return {
    status: "ok",
    country: preferred.name,
    countryCode: preferred.code,
    national,
  };
}

export function uniqueMentorshipSubjects(subjects: string[]) {
  const picked: MentorshipSubject[] = [];
  for (const subject of subjects) {
    if (!SUBJECTS.has(subject)) continue;
    if (picked.includes(subject as MentorshipSubject)) continue;
    picked.push(subject as MentorshipSubject);
  }
  return picked;
}

export function mentorshipRequestIssues(
  input: MentorshipDraft,
): Partial<Record<MentorshipField, string>> {
  const errors: Partial<Record<MentorshipField, string>> = {};
  const name = input.name.trim().replace(/\s+/g, " ");
  const email = input.email.trim();
  const grade = input.grade.trim().replace(/\s+/g, " ");
  const goals = input.goals.trim();
  const availability = input.availability.trim();
  const timezone = input.timezone.trim();
  const subjects = input.subjects.map((subject) => subject.trim());

  if (!name) errors.name = "Enter the student's name";
  else if (name.length > 200 || !/^\p{L}[\p{L}\s.'-]{1,199}$/u.test(name))
    errors.name = "Enter the student's name";

  if (!email) errors.email = "Parent's email is required";
  else if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Enter a valid email";

  if (subjects.length > 9) errors.subjects = "Choose up to 9 subjects";
  else if (subjects.some((subject) => !SUBJECTS.has(subject)))
    errors.subjects = "Choose a subject from the list";

  if (!grade) errors.grade = "Enter a grade or level";
  else if (grade.length > 80) errors.grade = "Keep this to 80 characters";

  const needsWriting =
    subjects.length === 0 || subjects.includes("Something else");
  if (goals.length > 2000) errors.goals = "Keep this to 2000 characters";
  else if (needsWriting && goals.length < 8) {
    errors.goals = subjects.includes("Something else")
      ? "Tell us what the other subject is"
      : "Pick a subject above, or tell us what we should help with";
  }

  if (availability.length > 200)
    errors.availability = "Keep this to 200 characters";

  if (!isKnownTimeZone(timezone)) errors.timezone = "Select a time zone";

  const phone = parseWhatsAppNumber(input.contactNumber);
  if (typeof phone === "string") errors.contactNumber = phone;

  return errors;
}
