"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import MentorshipRequestForm from "~/components/features/mentorship-request-form";
import { mentorshipSubjectCards } from "~/data/mentorship-subjects";
import { cn } from "~/lib/utils";

const steps = [
  {
    title: "You tell us",
    text: "The subject, the grade, and what should change.",
  },
  {
    title: "We find the teacher",
    text: "Matched to subject, level and time zone. You see their profile first.",
  },
  {
    title: "Meet them",
    text: "A first class to check the fit, for the student and for you.",
  },
  {
    title: "Classes start",
    text: "Live, one-on-one, at a pace set by the student.",
  },
];

export default function PremiumRequest({
  sourceCourse = "",
}: {
  sourceCourse?: string;
}) {
  const [subjects, setSubjects] = useState<string[]>([]);

  const toggle = (subject: string) => {
    setSubjects((current) =>
      current.includes(subject)
        ? current.filter((item) => item !== subject)
        : [...current, subject],
    );
  };

  return (
    <>
      <section
        id="subjects"
        className="premium-block"
        aria-labelledby="premium-subjects-title"
      >
        <div className="site-container">
          <div className="premium-split">
            <h2 id="premium-subjects-title">
              What should we
              <br />
              help with?
            </h2>
            <p>Tap one or more. They&apos;re added to your request below.</p>
          </div>
          <div className="premium-subjects">
            {mentorshipSubjectCards.map((subject) => {
              const selected = subjects.includes(subject.id);
              return (
                <button
                  key={subject.id}
                  type="button"
                  className={cn(
                    "premium-subject",
                    selected && "is-on",
                    subject.id === "Something else" && "is-other",
                  )}
                  data-tone={subject.tone}
                  aria-pressed={selected}
                  onClick={() => toggle(subject.id)}
                >
                  <span className="premium-subject-tick" aria-hidden="true">
                    ✓
                  </span>
                  <span className="premium-subject-mark" aria-hidden="true">
                    {subject.mark}
                  </span>
                  <span className="premium-subject-title">{subject.title}</span>
                  <span className="premium-subject-text">{subject.text}</span>
                  {subject.badge ? (
                    <span className="premium-subject-badge">
                      {subject.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          <div className="premium-picked">
            <span className="premium-picked-label">Your request</span>
            <div className="premium-picked-chips" aria-live="polite">
              {subjects.length > 0 ? (
                subjects.map((subject) => <span key={subject}>{subject}</span>)
              ) : (
                <em>Nothing picked yet</em>
              )}
            </div>
            <a className="public-button public-button--orange" href="#request">
              Continue
              <ArrowRight aria-hidden="true" />
            </a>
          </div>
          <div className="premium-note">
            <Image
              src="/chirag.jpg"
              alt=""
              width={104}
              height={104}
              className="premium-note-photo"
            />
            <p>
              <b>Math is taught by me, Chirag.</b> For every other subject, we
              find a teacher who fits your child&apos;s level, goals and time
              zone, and send you their profile. You meet the teacher before you
              pay anything.
            </p>
          </div>
        </div>
      </section>

      <section className="premium-block" aria-labelledby="premium-steps-title">
        <div className="site-container">
          <div className="premium-split">
            <h2 id="premium-steps-title">
              From a note
              <br />
              to a first class.
            </h2>
            <p>
              No course to choose and nothing to pay until you&apos;re happy
              with the teacher.
            </p>
          </div>
          <ol className="premium-steps">
            {steps.map((step, index) => (
              <li key={step.title}>
                <span aria-hidden="true">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="request"
        className="premium-block premium-request"
        aria-labelledby="premium-request-title"
      >
        <div className="site-container premium-request-grid">
          <div className="premium-request-copy">
            <p className="public-eyebrow">Tell us what you need</p>
            <h2 id="premium-request-title">
              A few lines
              <br />
              is <em>enough.</em>
            </h2>
            <p>
              A parent or the student can send this. We read every request and
              reply by email with a teacher and a plan.
            </p>
            <ul>
              <li>No course to choose yet</li>
              <li>Nothing to pay on this page</li>
              <li>Meet the teacher first</li>
            </ul>
          </div>
          <div className="premium-form-card">
            <MentorshipRequestForm
              sourceCourse={sourceCourse}
              subjects={subjects}
            />
          </div>
        </div>
        <p className="site-container premium-alt">
          Prefer a small live group?{" "}
          <Link href="/#courses">See our AP courses →</Link>
        </p>
      </section>
    </>
  );
}
