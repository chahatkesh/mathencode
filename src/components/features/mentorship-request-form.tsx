"use client";

import { ArrowRight } from "lucide-react";
import { useId, useMemo, useState, useSyncExternalStore } from "react";
import { mentorshipRequestIssues } from "~/lib/mentorship-request";
import {
  browserTimeZone,
  isKnownTimeZone,
  timeZoneOptions,
} from "~/lib/time-zones";
import { normalizePhoneInput } from "~/lib/phone-input";

const TIME_ZONE_PRESETS = [
  { id: "America/New_York", label: "US Eastern (ET)" },
  { id: "America/Chicago", label: "US Central (CT)" },
  { id: "America/Denver", label: "US Mountain (MT)" },
  { id: "America/Los_Angeles", label: "US Pacific (PT)" },
  { id: "Asia/Kolkata", label: "India (IST)" },
] as const;

const TIME_ZONE_ALIASES: Record<string, string> = {
  "Asia/Calcutta": "Asia/Kolkata",
};

function subscribeToTimeZone() {
  return () => {};
}

type FormState = {
  name: string;
  grade: string;
  goals: string;
  availability: string;
  email: string;
  phone: string;
};

const EMPTY_FORM: FormState = {
  name: "",
  grade: "",
  goals: "",
  availability: "",
  email: "",
  phone: "",
};

export default function MentorshipRequestForm({
  sourceCourse = "",
  subjects,
}: {
  sourceCourse?: string;
  subjects: string[];
}) {
  const uid = useId();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const detectedTimeZone = useSyncExternalStore(
    subscribeToTimeZone,
    browserTimeZone,
    () => "",
  );
  const [zoneChoice, setZoneChoice] = useState<string | null>(null);
  const [otherZone, setOtherZone] = useState("");
  const zones = useMemo(() => timeZoneOptions(), []);
  const [errors, setErrors] = useState<
    Partial<Record<string, string | undefined>>
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [succeeded, setSucceeded] = useState(false);

  const detectedPreset = TIME_ZONE_PRESETS.find(
    (zone) =>
      zone.id === (TIME_ZONE_ALIASES[detectedTimeZone] ?? detectedTimeZone),
  );
  const selectValue =
    zoneChoice ??
    (detectedPreset ? detectedPreset.id : detectedTimeZone ? "other" : "");
  const timezone =
    selectValue === "other"
      ? otherZone || (detectedPreset ? "" : detectedTimeZone)
      : selectValue;

  const draft = {
    name: form.name,
    email: form.email,
    subjects,
    grade: form.grade,
    goals: form.goals,
    availability: form.availability,
    timezone,
    contactNumber: form.phone,
  };

  const update =
    (field: keyof FormState) =>
    (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      const value =
        field === "phone"
          ? normalizePhoneInput(event.target.value)
          : event.target.value;
      const errorKey = field === "phone" ? "contactNumber" : field;
      setForm((current) => ({ ...current, [field]: value }));
      setFormError(null);
      setErrors((current) => {
        if (!current[errorKey]) return current;
        const next = { ...current };
        delete next[errorKey];
        return next;
      });
    };

  const chooseZone = (value: string) => {
    setZoneChoice(value);
    setFormError(null);
    setErrors((current) => {
      if (!current.timezone) return current;
      const next = { ...current };
      delete next.timezone;
      return next;
    });
  };

  const showError = (field: string, message?: string) => {
    setErrors((current) => {
      if (message) {
        if (current[field] === message) return current;
        return { ...current, [field]: message };
      }
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const blur =
    (field: keyof FormState) =>
    (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const errorKey = field === "phone" ? "contactNumber" : field;
      const nextDraft = {
        ...draft,
        ...(field === "phone"
          ? { contactNumber: event.currentTarget.value }
          : { [field]: event.currentTarget.value }),
      };
      showError(errorKey, mentorshipRequestIssues(nextDraft)[errorKey]);
    };

  const zoneFromPreset = (value: string) =>
    value === "other"
      ? otherZone || (detectedPreset ? "" : detectedTimeZone)
      : value;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = mentorshipRequestIssues(draft);
    setErrors(nextErrors);
    const firstInvalid = (
      [
        "name",
        "grade",
        "goals",
        "timezone",
        "availability",
        "email",
        "contactNumber",
      ] as const
    ).find((field) => nextErrors[field]);
    if (firstInvalid) {
      const focusId = firstInvalid === "contactNumber" ? "phone" : firstInvalid;
      document.getElementById(`${uid}-${focusId}`)?.focus();
      return;
    }

    setLoading(true);
    setFormError(null);
    try {
      const response = await fetch("/api/mentorship-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subjects,
          grade: form.grade.trim(),
          goals: form.goals.trim(),
          availability: form.availability.trim(),
          contactNumber: form.phone.trim(),
          timezone,
          sourceCourse,
        }),
      });
      const result = (await response.json()) as { message?: string };
      if (!response.ok) {
        setFormError(result.message || "Something went wrong. Try again.");
        return;
      }
      setSucceeded(true);
    } catch (error) {
      console.error("Error submitting mentorship request:", error);
      setFormError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  if (succeeded) {
    return (
      <div className="premium-success">
        <p className="public-eyebrow">Requested</p>
        <h3>We’ll be in touch</h3>
        <p>
          We got your request. We’ll reply by email with a teacher and a plan.
        </p>
      </div>
    );
  }

  const fieldClass = (invalid: boolean) =>
    `premium-input${invalid ? " premium-input--invalid" : ""}`;

  return (
    <form
      className="public-form premium-form"
      onSubmit={handleSubmit}
      noValidate
    >
      {sourceCourse ? (
        <p className="premium-source">
          You were looking at <strong>{sourceCourse}</strong>. Tell us if you
          want one-on-one help with that, or describe something else.
        </p>
      ) : null}

      <div className="premium-field">
        <span id={`${uid}-subjects-label`}>Subjects</span>
        <div
          className="premium-chips"
          aria-labelledby={`${uid}-subjects-label`}
        >
          {subjects.length > 0 ? (
            subjects.map((subject) => <span key={subject}>{subject}</span>)
          ) : (
            <em>Pick from the cards above, or write it below</em>
          )}
        </div>
        {errors.subjects ? (
          <p className="premium-field-error">{errors.subjects}</p>
        ) : null}
      </div>

      <div className="premium-pair">
        <Field id={`${uid}-name`} label="Student's name" error={errors.name}>
          <input
            id={`${uid}-name`}
            type="text"
            name="name"
            autoComplete="name"
            value={form.name}
            onChange={update("name")}
            onBlur={blur("name")}
            placeholder="First name"
            maxLength={200}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${uid}-name-error` : undefined}
            className={fieldClass(Boolean(errors.name))}
          />
        </Field>
        <Field id={`${uid}-grade`} label="Grade or level" error={errors.grade}>
          <input
            id={`${uid}-grade`}
            type="text"
            name="grade"
            value={form.grade}
            onChange={update("grade")}
            onBlur={blur("grade")}
            placeholder="e.g. Grade 9, beginner"
            maxLength={80}
            aria-invalid={Boolean(errors.grade)}
            aria-describedby={errors.grade ? `${uid}-grade-error` : undefined}
            className={fieldClass(Boolean(errors.grade))}
          />
        </Field>
      </div>

      <Field
        id={`${uid}-goals`}
        label="What should we help with?"
        error={errors.goals}
      >
        <textarea
          id={`${uid}-goals`}
          name="goals"
          rows={4}
          value={form.goals}
          onChange={update("goals")}
          onBlur={blur("goals")}
          maxLength={2000}
          placeholder="e.g. Piano for a beginner, or chemistry before the May exam, or keeping up with Algebra 2"
          aria-invalid={Boolean(errors.goals)}
          aria-describedby={errors.goals ? `${uid}-goals-error` : undefined}
          className={fieldClass(Boolean(errors.goals))}
        />
      </Field>

      <div className="premium-pair">
        <Field id={`${uid}-timezone`} label="Time zone" error={errors.timezone}>
          <select
            id={`${uid}-timezone`}
            name="timezone"
            value={selectValue}
            onChange={(event) => chooseZone(event.target.value)}
            onBlur={(event) =>
              showError(
                "timezone",
                mentorshipRequestIssues({
                  ...draft,
                  timezone: zoneFromPreset(event.currentTarget.value),
                }).timezone,
              )
            }
            aria-invalid={Boolean(errors.timezone)}
            aria-describedby={
              errors.timezone ? `${uid}-timezone-error` : undefined
            }
            className={fieldClass(Boolean(errors.timezone))}
          >
            <option value="">Select a time zone</option>
            {TIME_ZONE_PRESETS.map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.label}
              </option>
            ))}
            <option value="other">Other</option>
          </select>
          {selectValue === "other" ? (
            <select
              aria-label="Your time zone"
              value={timezone}
              onChange={(event) => {
                setOtherZone(event.target.value);
                setZoneChoice("other");
                setFormError(null);
                setErrors((current) => {
                  if (!current.timezone) return current;
                  const next = { ...current };
                  delete next.timezone;
                  return next;
                });
              }}
              onBlur={(event) =>
                showError(
                  "timezone",
                  mentorshipRequestIssues({
                    ...draft,
                    timezone: event.currentTarget.value,
                  }).timezone,
                )
              }
              className={fieldClass(
                Boolean(errors.timezone) && !isKnownTimeZone(timezone),
              )}
            >
              <option value="">Select your time zone</option>
              {zones.map((zone) => (
                <option key={zone} value={zone}>
                  {zone.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          ) : null}
        </Field>
        <Field
          id={`${uid}-availability`}
          label="Good days and times"
          error={errors.availability}
        >
          <input
            id={`${uid}-availability`}
            type="text"
            name="availability"
            value={form.availability}
            onChange={update("availability")}
            onBlur={blur("availability")}
            placeholder="e.g. weekday evenings"
            maxLength={200}
            aria-invalid={Boolean(errors.availability)}
            aria-describedby={
              errors.availability ? `${uid}-availability-error` : undefined
            }
            className={fieldClass(Boolean(errors.availability))}
          />
        </Field>
      </div>

      <div className="premium-pair">
        <Field id={`${uid}-email`} label="Parent's email" error={errors.email}>
          <input
            id={`${uid}-email`}
            type="email"
            name="email"
            autoComplete="email"
            value={form.email}
            onChange={update("email")}
            onBlur={blur("email")}
            placeholder="you@email.com"
            maxLength={200}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${uid}-email-error` : undefined}
            className={fieldClass(Boolean(errors.email))}
          />
        </Field>
        <Field
          id={`${uid}-phone`}
          label={
            <>
              WhatsApp <small>(optional)</small>
            </>
          }
          error={errors.contactNumber}
        >
          <input
            id={`${uid}-phone`}
            type="tel"
            name="phone"
            autoComplete="tel"
            inputMode="tel"
            value={form.phone}
            onChange={update("phone")}
            onBlur={blur("phone")}
            placeholder="+1 555 123 4567"
            maxLength={40}
            aria-invalid={Boolean(errors.contactNumber)}
            aria-describedby={
              errors.contactNumber ? `${uid}-phone-error` : undefined
            }
            className={fieldClass(Boolean(errors.contactNumber))}
          />
        </Field>
      </div>

      {formError ? (
        <p role="alert" className="premium-form-error">
          {formError}
        </p>
      ) : null}

      <div className="premium-send">
        <p>We’ll reply by email. Nothing to pay on this page.</p>
        <button
          type="submit"
          disabled={loading}
          className="public-button public-button--orange"
        >
          {loading ? "Sending…" : "Send my request"}
          {loading ? null : <ArrowRight aria-hidden="true" />}
        </button>
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="premium-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="premium-field-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
