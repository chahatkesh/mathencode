import assert from "node:assert/strict";
import test from "node:test";
import { parseWhatsAppNumber } from "./mentorship-request";
import { mentorshipMessage, mentorshipRequestSchema } from "./validations";

const ready = {
  name: "Ava",
  email: "parent@example.com",
  grade: "Grade 9",
  timezone: "America/New_York",
  subjects: ["Math"],
  goals: "",
};

test("a subject and a grade are enough when the note is blank", () => {
  const parsed = mentorshipRequestSchema.safeParse(ready);
  assert.equal(parsed.success, true);
  if (!parsed.success) return;
  assert.equal(parsed.data.contactNumber, "");
  assert.equal(parsed.data.expectations, "");
  assert.deepEqual(parsed.data.subjects, ["Math"]);
});

test("something else needs a written subject", () => {
  const parsed = mentorshipRequestSchema.safeParse({
    ...ready,
    subjects: ["Something else"],
    goals: "Chess",
  });
  assert.equal(parsed.success, false);
  if (parsed.success) return;
  assert.equal(
    parsed.error.issues[0]?.message,
    "Tell us what the other subject is",
  );
});

test("a written request can stand without a picked subject", () => {
  const parsed = mentorshipRequestSchema.safeParse({
    ...ready,
    subjects: [],
    goals: "Help with Algebra 2 before the May exam",
  });
  assert.equal(parsed.success, true);
});

test("whatsapp is optional and a full number is parsed", () => {
  assert.deepEqual(parseWhatsAppNumber(""), { status: "empty" });
  assert.equal(
    parseWhatsAppNumber("5551234567"),
    "Include the country code, like +1 555 123 4567",
  );
  const parsed = parseWhatsAppNumber("+1 (555) 123-4567");
  assert.deepEqual(parsed, {
    status: "ok",
    country: "United States",
    countryCode: "+1",
    national: "5551234567",
  });
  const india = parseWhatsAppNumber("+91 98765 43210");
  if (typeof india === "string" || india.status !== "ok") {
    assert.fail(typeof india === "string" ? india : "expected a parsed number");
  }
  assert.equal(india.country, "India");
});

test("the saved note names the subject, grade, and days", () => {
  const note = mentorshipMessage({
    subjects: ["Music"],
    grade: "Beginner",
    goals: "Piano before a grade exam",
    availability: "weekday evenings",
    expectations: "",
    timezone: "Asia/Kolkata",
    sourceCourse: "",
  });
  assert.match(note, /Subjects: Music/);
  assert.match(note, /Grade or level: Beginner/);
  assert.match(note, /Piano before a grade exam/);
  assert.match(note, /weekday evenings/);
  assert.doesNotMatch(note, /hoping for/);
});
