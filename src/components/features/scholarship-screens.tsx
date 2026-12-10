"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { BookDemoButton } from "~/components/layout/book-demo-button";
import { SAMPLE_QUESTIONS } from "~/data/sample-questions";
import {
  firstName,
  readinessNote,
  scholarshipBands,
  scholarshipTier,
  type ScholarshipOffer,
} from "~/lib/scholarship";
import type { DiagnosticQuestionPublic, DiagnosticResult } from "~/types";

export function FlowSteps({ step }: { step: "register" | "ready" | "report" }) {
  const items = [
    { id: "register", label: "Register" },
    { id: "ready", label: "Test" },
    { id: "report", label: "Your report" },
  ] as const;
  const active = step === "register" ? 0 : step === "ready" ? 1 : 2;

  return (
    <ol className="sk-steps" aria-label="Test steps">
      {items.map((item, index) => (
        <li
          key={item.id}
          className={
            index < active ? "is-done" : index === active ? "is-on" : undefined
          }
        >
          <i aria-hidden="true">{index < active ? "✓" : index + 1}</i>
          {item.label}
        </li>
      ))}
    </ol>
  );
}

export function ScholarshipLanding({
  offer,
  minutes,
  questionCount,
  preview,
  closesLabel,
  children,
}: {
  offer: ScholarshipOffer | null;
  minutes: number;
  questionCount: number;
  preview: DiagnosticQuestionPublic | null;
  closesLabel: string | null;
  children: ReactNode;
}) {
  const course = offer?.courseTitle;
  return (
    <div className="sk-landing">
      <section className="sk-hero">
        <div>
          <p className="sk-kick">{course ? `Free · ${course}` : "Free"}</p>
          <h1>
            The Scholarship <em>Test.</em>
          </h1>
          <ul className="sk-facts">
            {minutes > 0 ? (
              <li>
                <b>{minutes}</b> min
              </li>
            ) : null}
            <li>
              <b>{questionCount}</b>{" "}
              {questionCount === 1 ? "question" : "questions"}
            </li>
            <li>Online, from home</li>
            <li>Instant report</li>
          </ul>
          <div className="sk-ladder">
            <article className="sk-rung sk-rung-top">
              <p>
                85%+<small>Score</small>
              </p>
              <b>25% merit scholarship</b>
              <span>Top reward</span>
            </article>
            <article className="sk-rung sk-rung-mid">
              <p>
                75–84%<small>Score</small>
              </p>
              <b>10% merit scholarship</b>
              <span>Unlocked</span>
            </article>
            <article className="sk-rung">
              <p>
                Everyone<small>who finishes</small>
              </p>
              <b>Free parent session + demo class</b>
              <span>Free</span>
            </article>
          </div>
          {closesLabel ? (
            <p className="sk-deadline">
              <i aria-hidden="true" />
              Cohort starts <b>{closesLabel}</b>
              {offer?.pricing
                ? ` · first ${offer.pricing.foundingSeats} students get founding pricing`
                : null}
            </p>
          ) : null}
          {preview ? (
            <aside className="sk-sample" aria-label="Sample question">
              <div className="sk-sample-head">
                <span>Sample question</span>
                <span>Not scored</span>
              </div>
              <p>{preview.prompt}</p>
              <div className="sk-sample-options">
                {preview.options.map((option, index) => (
                  <span key={option}>
                    {String.fromCharCode(65 + index)} {option}
                  </span>
                ))}
              </div>
              <div className="sk-sample-bar" aria-hidden="true">
                <i />
              </div>
              <p className="sk-sample-foot">
                Question 1 of <b>{questionCount}</b>
              </p>
            </aside>
          ) : null}
        </div>
        {children}
      </section>
      <ol className="sk-how">
        <li>
          <span>1</span>
          <b>Register</b>
          <small>One minute.</small>
        </li>
        <li>
          <span>2</span>
          <b>Take the test</b>
          <small>MCQs, timed, from home.</small>
        </li>
        <li>
          <span>3</span>
          <b>Get your report</b>
          <small>Score, strengths, gaps.</small>
        </li>
        <li className="is-last">
          <span>4</span>
          <b>Unlock rewards</b>
          <small>Scholarship + parent session.</small>
        </li>
      </ol>
      <ul className="sk-rules">
        <li>One attempt per student</li>
        <li>Take it on your own</li>
        <li>Calculator not needed</li>
        <li>Rewards held for 7 days</li>
      </ul>
    </div>
  );
}

export function TestReady({
  mode,
  offer,
  studentName,
  minutes,
  questionCount,
  checks,
  onToggle,
  onStart,
  onSamples,
  starting,
  error,
}: {
  mode: "scholarship" | "course";
  offer: ScholarshipOffer | null;
  studentName: string;
  minutes: number;
  questionCount: number;
  checks: { quiet: boolean; paper: boolean; own: boolean };
  onToggle: (key: "quiet" | "paper" | "own") => void;
  onStart: () => void;
  onSamples?: () => void;
  starting: boolean;
  error: string;
}) {
  const name = firstName(studentName);
  const bands = scholarshipBands(questionCount);
  const ready = checks.quiet && checks.paper && checks.own;
  const label = mode === "scholarship" ? "Scholarship Test" : "Diagnostic test";
  const course = offer?.courseTitle;

  return (
    <div className="sk-ready-page">
      <FlowSteps step="ready" />
      <div className="sk-ready">
        <section className="sk-panel">
          <p className="sk-kick">{course ? `${course} · ${label}` : label}</p>
          <h1>
            {name ? (
              <>
                You&apos;re all set, <em>{name}.</em>
              </>
            ) : (
              <>You&apos;re all set.</>
            )}
          </h1>
          <p className="sk-sub">
            Read this once, then start when you&apos;re ready.
          </p>
          <ul className="sk-rule-grid">
            <li>
              <b>{questionCount}</b>
              <span>{questionCount === 1 ? "question" : "questions"}</span>
            </li>
            <li>
              <b>{minutes > 0 ? `${minutes} min` : "Untimed"}</b>
              <span>{minutes > 0 ? "timer starts on Start" : "no timer"}</span>
            </li>
            <li>
              <b>1 attempt</b>
              <span>no retakes</span>
            </li>
            <li>
              <b>No calculator</b>
              <span>pen and paper are fine</span>
            </li>
            <li>
              <b>Go back</b>
              <span>change answers anytime</span>
            </li>
            <li>
              <b>Auto-submit</b>
              <span>when time runs out</span>
            </li>
          </ul>
          <fieldset className="sk-checks">
            <legend>Before you start</legend>
            {(
              [
                ["quiet", "I'm in a quiet place with time to finish"],
                ["paper", "I have pen and paper for rough work"],
                ["own", "I'll take the test on my own"],
              ] as const
            ).map(([key, text]) => (
              <label key={key}>
                <input
                  type="checkbox"
                  checked={checks[key]}
                  onChange={() => onToggle(key)}
                />
                <i aria-hidden="true">{checks[key] ? "✓" : ""}</i>
                {text}
              </label>
            ))}
          </fieldset>
          {error ? (
            <p role="alert" className="diagnostic-error">
              {error}
            </p>
          ) : null}
          <div className="sk-go">
            <button
              type="button"
              className="public-button public-button--orange"
              onClick={onStart}
              disabled={!ready || starting || questionCount === 0}
            >
              {starting ? "Starting" : "Start the test"}{" "}
              <span aria-hidden="true">→</span>
            </button>
            <small>
              {minutes > 0
                ? `The ${minutes}-minute timer starts now.`
                : "You can submit whenever you are finished."}
            </small>
          </div>
        </section>
        <aside className="sk-side">
          {mode === "scholarship" && onSamples ? (
            <div className="sk-try">
              <p>Optional warm-up</p>
              <h2>Try 6 sample questions</h2>
              <p>Same style, no timer, not scored.</p>
              <button
                type="button"
                className="public-button public-button--paper"
                onClick={onSamples}
              >
                Try samples <span aria-hidden="true">→</span>
              </button>
            </div>
          ) : null}
          {mode === "scholarship" ? (
            <div className="sk-reward-card">
              <h2>What you can unlock</h2>
              <ul>
                <li>
                  <b>{bands.merit}</b>
                  <span>25% scholarship</span>
                </li>
                {bands.partial ? (
                  <li>
                    <b>{bands.partial}</b>
                    <span>10% scholarship</span>
                  </li>
                ) : null}
                <li>
                  <b>Everyone</b>
                  <span>Free parent session</span>
                </li>
              </ul>
            </div>
          ) : (
            <div className="sk-reward-card">
              <h2>After you submit</h2>
              <ul>
                <li>
                  <b>Your score</b>
                  <span>Right away</span>
                </li>
                <li>
                  <b>Each question</b>
                  <span>With the answer</span>
                </li>
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export function SamplePractice({ onBack }: { onBack: () => void }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const correct = SAMPLE_QUESTIONS.filter(
    (question, index) => picked[index] === question.correctIndex,
  ).length;

  return (
    <div className="sk-samples">
      <div className="sk-samples-head">
        <div>
          <p className="sk-kick">Practice · Not scored</p>
          <h1>
            Try 6 sample <em>questions.</em>
          </h1>
        </div>
        <p>
          Same style as the real test.
          <br />
          <b>No timer.</b> Tap an answer to check it.
        </p>
      </div>
      <div className="sk-sample-grid">
        {SAMPLE_QUESTIONS.map((question, index) => {
          const choice = picked[index];
          const answered = typeof choice === "number";
          return (
            <article key={question.prompt} className="sk-practice">
              <div className="sk-practice-top">
                <span>Q{index + 1}</span>
                <small>{question.topic}</small>
              </div>
              <h2>{question.prompt}</h2>
              <div className="sk-practice-options">
                {question.options.map((option, optionIndex) => {
                  const selected = choice === optionIndex;
                  const isCorrect = optionIndex === question.correctIndex;
                  const state = !answered
                    ? ""
                    : isCorrect
                      ? "is-right"
                      : selected
                        ? "is-wrong"
                        : "";
                  return (
                    <button
                      key={option}
                      type="button"
                      className={state}
                      disabled={answered}
                      onClick={() =>
                        setPicked((current) => ({
                          ...current,
                          [index]: optionIndex,
                        }))
                      }
                    >
                      <i>{String.fromCharCode(65 + optionIndex)}</i>
                      {option}
                    </button>
                  );
                })}
              </div>
              {answered ? (
                <p
                  className={
                    choice === question.correctIndex ? "is-right" : "is-wrong"
                  }
                >
                  {choice === question.correctIndex
                    ? "Correct. "
                    : "Not quite. "}
                  {question.explanation}
                </p>
              ) : null}
            </article>
          );
        })}
      </div>
      <div className="sk-sample-bar-end">
        <b>
          {correct}/{SAMPLE_QUESTIONS.length}
        </b>
        <p>
          <strong>Warmed up?</strong>
          <span>The real test is timed, scored, and one attempt.</span>
        </p>
        <button
          type="button"
          className="public-button public-button--orange"
          onClick={onBack}
        >
          Go to the real test <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}

function ScoreRing({ result }: { result: DiagnosticResult }) {
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  const dash = (result.percentage / 100) * circumference;
  return (
    <div className="sk-ring">
      <svg width="150" height="150" viewBox="0 0 150 150" aria-hidden="true">
        <circle
          cx="75"
          cy="75"
          r={radius}
          fill="none"
          stroke="#efe8dd"
          strokeWidth="13"
        />
        <circle
          cx="75"
          cy="75"
          r={radius}
          fill="none"
          stroke="#e0532c"
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          transform="rotate(-90 75 75)"
        />
      </svg>
      <b>
        {result.correct}/{result.totalQuestions}
        <small>{result.percentage}% score</small>
      </b>
    </div>
  );
}

export function ReadinessReport({
  mode,
  result,
  studentName,
  offer,
  contact,
}: {
  mode: "scholarship" | "course";
  result: DiagnosticResult;
  studentName: string;
  offer: ScholarshipOffer | null;
  contact?: ReactNode;
}) {
  const name = firstName(studentName);
  const tier = scholarshipTier(result.percentage);
  const course = offer?.courseTitle || result.courseTitle;
  const strong = tier !== "session";
  const parts = [
    {
      label: "Correct",
      value: result.correct,
      width: result.totalQuestions
        ? (result.correct / result.totalQuestions) * 100
        : 0,
    },
    {
      label: "Incorrect",
      value: result.incorrect,
      width: result.totalQuestions
        ? (result.incorrect / result.totalQuestions) * 100
        : 0,
      gap: true,
    },
    {
      label: "Unanswered",
      value: result.unanswered,
      width: result.totalQuestions
        ? (result.unanswered / result.totalQuestions) * 100
        : 0,
      gap: result.unanswered > 0,
    },
  ];

  const rewards = [
    ...(tier === "merit"
      ? [
          {
            title: "25% merit scholarship",
            note: "For scoring 85% or higher",
            tag: "Unlocked",
          },
        ]
      : []),
    ...(tier === "partial"
      ? [
          {
            title: "10% merit scholarship",
            note: "For scoring 75% or higher",
            tag: "Unlocked",
          },
        ]
      : []),
    ...(offer?.pricing
      ? [
          {
            title: "Founding Cohort price",
            note: `The first ${offer.pricing.foundingSeats} students`,
            tag: "Open",
          },
        ]
      : []),
    {
      title: "Free parent session + demo class",
      note: "Go through these results together",
      tag: "Free",
    },
  ];

  return (
    <div className="sk-report">
      <div className="sk-report-grid">
        <div>
          <p className="sk-kick">
            {mode === "scholarship"
              ? "Scholarship Test complete · Your Readiness Report"
              : "Diagnostic test complete"}
          </p>
          <h1>
            {strong ? "Strong start" : "Here's where you stand"}
            {name ? (
              <>
                , <em>{name}.</em>
              </>
            ) : (
              "."
            )}
            {strong ? (
              <>
                <br />
                Here&apos;s where you stand.
              </>
            ) : null}
          </h1>
          <p className="sk-sub">
            {mode === "scholarship"
              ? "Your answers show what is already solid and what to work on next. A copy is saved with the email you registered."
              : "Your score is ready. Add your details to open each question, the correct answer, and a short explanation."}
          </p>
          <div className="sk-scorecard">
            <ScoreRing result={result} />
            <div className="sk-bars">
              {parts.map((part) => (
                <div
                  key={part.label}
                  className={part.gap ? "sk-bar is-gap" : "sk-bar"}
                >
                  <label>
                    {part.label}
                    <span>
                      {part.value}/{result.totalQuestions}
                    </span>
                  </label>
                  <i>
                    <u style={{ width: `${part.width}%` }} />
                  </i>
                </div>
              ))}
            </div>
          </div>
          <p className="sk-note">
            <b>What this means: </b>
            {mode === "scholarship"
              ? readinessNote(
                  result.percentage,
                  course === "Common test" ? "" : course,
                )
              : `${result.correct} of ${result.totalQuestions} correct.`}
          </p>
        </div>

        {mode === "scholarship" ? (
          <div className="sk-unlock">
            <h2>
              You&apos;ve unlocked <span>{rewards.length} rewards</span>
            </h2>
            <ul>
              {rewards.map((reward) => (
                <li key={reward.title}>
                  <div>
                    <b>{reward.title}</b>
                    <small>{reward.note}</small>
                  </div>
                  <span>{reward.tag}</span>
                </li>
              ))}
            </ul>
            {offer?.pricing ? (
              <div className="sk-personal">
                <div className="sk-personal-top">
                  <span>Your personal price</span>
                  <span>Ready</span>
                </div>
                <div className="sk-personal-row">
                  <div className="sk-blur" aria-hidden="true">
                    $•••<small>/month</small>
                  </div>
                  <p>
                    <b>
                      Founding price
                      {tier === "merit"
                        ? " + 25% scholarship"
                        : tier === "partial"
                          ? " + 10% scholarship"
                          : ""}
                      .
                    </b>{" "}
                    We&apos;ll go through your plan and your price together in
                    the free parent session.
                  </p>
                </div>
                <p className="sk-included">
                  {offer.pricing.periodLabel}. Paid in{" "}
                  {offer.pricing.instalments} monthly{" "}
                  {offer.pricing.instalments === 1
                    ? "instalment"
                    : "instalments"}
                  .
                  {offer.pricing.included.length > 0
                    ? ` Includes ${offer.pricing.included.join(", ")}.`
                    : ""}
                </p>
              </div>
            ) : null}
            <div className="sk-report-cta">
              <BookDemoButton className="public-button public-button--orange">
                Book the free parent session <span aria-hidden="true">→</span>
              </BookDemoButton>
              <Link
                href={offer?.courseHref ?? "/courses"}
                className="public-button sk-ghost"
              >
                Reserve my seat
              </Link>
            </div>
            <p className="sk-hold">
              Your rewards are held for <b>7 days</b>. Book your session to keep
              them.
            </p>
            {contact}
          </div>
        ) : (
          <div className="sk-course-next">
            <h2>Next step</h2>
            <p>
              Book a parent call and we will walk through this {course} result.
            </p>
            <BookDemoButton className="public-button public-button--orange">
              Book a free parent call <span aria-hidden="true">→</span>
            </BookDemoButton>
            {contact}
          </div>
        )}
      </div>
    </div>
  );
}
