"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { COUNTRY_CODES, type CountryOption } from "~/data/countries";
import { isValidPhoneInput, normalizePhoneInput } from "~/lib/phone-input";
import { browserTimeZone, timeZoneOptions } from "~/lib/time-zones";

const POPULAR_COUNTRIES = ["IN", "US", "GB", "AE", "CA", "AU", "SG"];

type FormState = {
  name: string;
  email: string;
  phone: string;
  preferredTime: string;
};

type FieldName = keyof FormState | "country" | "timezone";
type FieldErrors = Partial<Record<FieldName, string>>;

function validate(
  form: FormState,
  countryName: string,
  countryCode: string,
  timezone: string,
): FieldErrors {
  const errors: FieldErrors = {};
  const name = form.name.trim();
  const email = form.email.trim();
  const preferredTime = form.preferredTime.trim();

  if (!name) errors.name = "Name is required";
  else if (name.length < 2) errors.name = "Use at least 2 characters";

  if (!email) errors.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Enter a valid email";

  if (!countryName || !countryCode) errors.country = "Select your country";

  if (!form.phone.trim()) errors.phone = "Phone number is required";
  else if (!isValidPhoneInput(form.phone, countryCode))
    errors.phone = "Enter a valid phone number without the country code";

  if (!timezone) errors.timezone = "Select your timezone";

  if (!preferredTime) errors.preferredTime = "Tell us a preferred class time";
  else if (preferredTime.length < 2)
    errors.preferredTime = "Tell us a preferred class time";

  return errors;
}

export function JoinWaitlistButton({
  course,
  className,
}: {
  course: { slug: string; title: string };
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        Join waitlist
      </button>
      <WaitlistDialog
        course={course}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

export function WaitlistDialog({
  course,
  open,
  onClose,
}: {
  course: { slug: string; title: string };
  open: boolean;
  onClose: () => void;
}) {
  const titleId = useId();
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => {
      document
        .querySelector<HTMLElement>("[data-waitlist-dialog] input")
        ?.focus();
    });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [open]);

  if (!open) return null;

  const dialog = (
    <div
      className="demo-overlay fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-waitlist-dialog
        className="demo-dialog max-h-[min(92dvh,820px)] w-full max-w-lg overflow-y-auto overscroll-contain border pb-[env(safe-area-inset-bottom)]"
      >
        <div className="demo-dialog-header sticky top-0 z-10 flex items-start justify-between gap-4 px-6 pb-4 pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-8 sm:pt-8">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-secondary">
              Coming soon
            </p>
            <h2
              id={titleId}
              className="mt-2 text-balance text-2xl font-semibold tracking-tight text-dark"
            >
              Join the {course.title} waitlist
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-dark/65">
              Tell us when you can study. We use this to decide which course
              opens next.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/10 text-dark/55 hover:text-dark"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-6 pb-8 pt-2 sm:px-8">
          <WaitlistForm courseSlug={course.slug} />
        </div>
      </div>
    </div>
  );

  const host = document.querySelector(".public-site");
  return host ? createPortal(dialog, host) : dialog;
}

function WaitlistForm({ courseSlug }: { courseSlug: string }) {
  const uid = useId();
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    phone: "",
    preferredTime: "",
  });
  const [countryName, setCountryName] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [countryQuery, setCountryQuery] = useState("");
  const [countryOpen, setCountryOpen] = useState(false);
  const [timezone, setTimezone] = useState(browserTimeZone);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const pickingCountry = useRef(false);
  const zones = useMemo(() => timeZoneOptions(), []);

  const normalizedQuery = countryQuery.trim().toLowerCase();
  const matches = useMemo(() => {
    if (!normalizedQuery) return [];
    return COUNTRY_CODES.filter(
      (country) =>
        country.name.toLowerCase().includes(normalizedQuery) ||
        country.code.includes(normalizedQuery),
    ).slice(0, 12);
  }, [normalizedQuery]);
  const popular = useMemo(
    () =>
      POPULAR_COUNTRIES.map((id) =>
        COUNTRY_CODES.find((country) => country.country === id),
      ).filter((country): country is CountryOption => Boolean(country)),
    [],
  );
  const visible = normalizedQuery ? matches : popular;

  const selectCountry = (country: CountryOption) => {
    setCountryName(country.name);
    setCountryCode(country.code);
    setCountryQuery(country.name);
    setCountryOpen(false);
    window.setTimeout(() => {
      pickingCountry.current = false;
    }, 200);
    setErrors((current) => {
      if (!current.country && !current.phone) return current;
      const next = { ...current };
      delete next.country;
      if (next.phone === "Select your country") delete next.phone;
      return next;
    });
  };

  const update =
    (field: keyof FormState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value =
        field === "phone"
          ? normalizePhoneInput(event.target.value)
          : event.target.value;
      setForm((current) => ({ ...current, [field]: value }));
      setFormError(null);
      setErrors((current) => {
        if (!current[field]) return current;
        const next = { ...current };
        delete next[field];
        return next;
      });
    };

  const blur = (field: keyof FormState) => () => {
    const next = validate(form, countryName, countryCode, timezone)[field];
    setErrors((current) => {
      const copy = { ...current };
      if (next) copy[field] = next;
      else delete copy[field];
      return copy;
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = validate(form, countryName, countryCode, timezone);
    setErrors(nextErrors);
    const firstInvalid = (
      [
        "name",
        "email",
        "country",
        "phone",
        "timezone",
        "preferredTime",
      ] as const
    ).find((field) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(`${uid}-${firstInvalid}`)?.focus();
      return;
    }

    setLoading(true);
    setFormError(null);
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseSlug,
          name: form.name.trim(),
          email: form.email.trim(),
          contactNumber: form.phone.trim(),
          countryCode,
          country: countryName,
          timezone,
          preferredTime: form.preferredTime.trim(),
        }),
      });
      const result = (await response.json()) as { message?: string };
      if (!response.ok) {
        setFormError(result.message || "Something went wrong. Try again.");
        return;
      }
      setSucceeded(true);
    } catch (error) {
      console.error("Error joining waitlist", error);
      setFormError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  if (succeeded) {
    return (
      <div className="py-6 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-secondary">
          You're on the list
        </p>
        <h3 className="mt-3 text-2xl font-semibold tracking-tight text-dark">
          We'll email you when it opens
        </h3>
        <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-dark/65">
          Your preferred time is saved with this course, so we know when a class
          would work.
        </p>
      </div>
    );
  }

  const fieldClass = (invalid: boolean) =>
    `w-full rounded-xl border bg-white px-3.5 py-3 text-sm text-dark outline-none transition-colors placeholder:text-dark/35 focus:border-secondary ${
      invalid ? "border-red-400" : "border-black/10"
    }`;

  return (
    <form
      className="public-form waitlist-form space-y-5"
      onSubmit={handleSubmit}
      noValidate
    >
      <Field id={`${uid}-name`} label="Name" error={errors.name}>
        <input
          id={`${uid}-name`}
          type="text"
          name="name"
          autoComplete="name"
          value={form.name}
          onChange={update("name")}
          onBlur={blur("name")}
          placeholder="Your name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? `${uid}-name-error` : undefined}
          className={fieldClass(Boolean(errors.name))}
        />
      </Field>

      <Field id={`${uid}-email`} label="Email" error={errors.email}>
        <input
          id={`${uid}-email`}
          type="email"
          name="email"
          autoComplete="email"
          value={form.email}
          onChange={update("email")}
          onBlur={blur("email")}
          placeholder="you@email.com"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? `${uid}-email-error` : undefined}
          className={fieldClass(Boolean(errors.email))}
        />
      </Field>

      <Field id={`${uid}-country`} label="Country" error={errors.country}>
        <div className="waitlist-country">
          <input
            id={`${uid}-country`}
            type="text"
            name="country"
            role="combobox"
            autoComplete="country-name"
            aria-autocomplete="list"
            aria-expanded={countryOpen}
            aria-controls={`${uid}-country-list`}
            value={countryOpen ? countryQuery : countryName}
            onChange={(event) => {
              setCountryQuery(event.target.value);
              setCountryName("");
              setCountryCode("");
              setCountryOpen(true);
              setFormError(null);
              setErrors((current) => {
                if (!current.country) return current;
                const next = { ...current };
                delete next.country;
                return next;
              });
            }}
            onFocus={() => {
              setCountryQuery(countryName);
              setCountryOpen(true);
            }}
            onBlur={(event) => {
              const value = event.currentTarget.value;
              window.setTimeout(() => {
                if (pickingCountry.current) {
                  pickingCountry.current = false;
                  setCountryOpen(false);
                  return;
                }
                const match = COUNTRY_CODES.find(
                  (country) =>
                    country.name.toLowerCase() === value.trim().toLowerCase(),
                );
                if (match) {
                  selectCountry(match);
                  return;
                }
                setCountryOpen(false);
                setCountryName("");
                setCountryCode("");
                setErrors((current) => ({
                  ...current,
                  country: "Select your country",
                }));
              }, 150);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                setCountryOpen(false);
                setCountryQuery(countryName);
                return;
              }
              if (event.key === "Enter" && countryOpen) {
                event.preventDefault();
                const first = visible[0];
                if (first) selectCountry(first);
              }
            }}
            placeholder="Start typing a country"
            aria-invalid={Boolean(errors.country)}
            aria-describedby={
              errors.country ? `${uid}-country-error` : undefined
            }
            className={fieldClass(Boolean(errors.country))}
          />
          {countryOpen ? (
            <ul
              id={`${uid}-country-list`}
              role="listbox"
              aria-label="Countries"
              className="waitlist-country-menu"
            >
              {!normalizedQuery ? (
                <li className="waitlist-country-label">Common</li>
              ) : null}
              {visible.length === 0 ? (
                <li className="waitlist-country-empty">No matching country</li>
              ) : (
                visible.map((country) => (
                  <li key={`${country.country}-${country.name}`}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={country.name === countryName}
                      className="waitlist-country-option"
                      onMouseDown={(event) => {
                        event.preventDefault();
                        pickingCountry.current = true;
                      }}
                      onClick={() => selectCountry(country)}
                    >
                      <span>
                        <span aria-hidden="true">{country.flag}</span>{" "}
                        {country.name}
                      </span>
                      <span>{country.code}</span>
                    </button>
                  </li>
                ))
              )}
              {!normalizedQuery ? (
                <li className="waitlist-country-empty">
                  Type to search every country.
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>
      </Field>

      <Field id={`${uid}-phone`} label="Number" error={errors.phone}>
        <div className="phone-field" data-invalid={Boolean(errors.phone)}>
          <span className="phone-country-trigger" aria-hidden="true">
            {countryCode || "+"}
          </span>
          <input
            id={`${uid}-phone`}
            type="tel"
            name="phone"
            autoComplete="tel-national"
            inputMode="tel"
            value={form.phone}
            onChange={update("phone")}
            onBlur={blur("phone")}
            placeholder="Phone number"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={`${uid}-phone-hint${errors.phone ? ` ${uid}-phone-error` : ""}`}
            className="phone-number"
          />
        </div>
        <p id={`${uid}-phone-hint`} className="phone-hint">
          Choose your country, then enter the number without the code.
        </p>
      </Field>

      <Field id={`${uid}-timezone`} label="Timezone" error={errors.timezone}>
        <select
          id={`${uid}-timezone`}
          name="timezone"
          value={timezone}
          onChange={(event) => {
            setTimezone(event.target.value);
            setFormError(null);
            setErrors((current) => {
              if (!current.timezone) return current;
              const next = { ...current };
              delete next.timezone;
              return next;
            });
          }}
          aria-invalid={Boolean(errors.timezone)}
          aria-describedby={
            errors.timezone ? `${uid}-timezone-error` : undefined
          }
          className={fieldClass(Boolean(errors.timezone))}
        >
          <option value="">Select your timezone</option>
          {zones.map((zone) => (
            <option key={zone} value={zone}>
              {zone.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </Field>

      <Field
        id={`${uid}-preferredTime`}
        label="Preferred class time"
        error={errors.preferredTime}
      >
        <input
          id={`${uid}-preferredTime`}
          type="text"
          name="preferredTime"
          value={form.preferredTime}
          onChange={update("preferredTime")}
          onBlur={blur("preferredTime")}
          placeholder="Weekday evenings, or Saturday morning"
          maxLength={300}
          aria-invalid={Boolean(errors.preferredTime)}
          aria-describedby={
            errors.preferredTime ? `${uid}-preferredTime-error` : undefined
          }
          className={fieldClass(Boolean(errors.preferredTime))}
        />
      </Field>

      {formError ? (
        <p role="alert" className="text-sm text-red-600">
          {formError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="public-button public-button--orange w-full"
      >
        {loading ? "Joining…" : "Join waitlist"}
      </button>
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
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-dark"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
