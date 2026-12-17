"use client";

import type { ReactNode } from "react";
import {
  firstName,
  readinessNote,
  scholarshipBands,
  scholarshipTier,
  type ScholarshipOffer,
} from "~/lib/scholarship";
import { TOPICS } from "~/lib/test-paper";
import type { DiagnosticResult } from "~/types";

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
  closesLabel,
  children,
}: {
  offer: ScholarshipOffer | null;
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
            </p>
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
  offer,
  studentName,
  minutes,
  questionCount,
  checks,
  onToggle,
  onStart,
  starting,
  error,
}: {
  offer: ScholarshipOffer | null;
  studentName: string;
  minutes: number;
  questionCount: number;
  checks: { quiet: boolean; paper: boolean; own: boolean };
  onToggle: (key: "quiet" | "paper" | "own") => void;
  onStart: () => void;
  starting: boolean;
  error: string;
}) {
  const name = firstName(studentName);
  const bands = scholarshipBands(questionCount);
  const ready = checks.quiet && checks.paper && checks.own;
  const label = "Scholarship Test";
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
              {starting ? "Starting" : "Start the test"}
            </button>
            <small>
              {minutes > 0
                ? `The ${minutes}-minute timer starts now.`
                : "You can submit whenever you are finished."}
            </small>
          </div>
        </section>
        <aside className="sk-side">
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
        </aside>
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
          stroke="#ff6700"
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
  result,
  studentName,
  offer,
  onReserve,
}: {
  result: DiagnosticResult;
  studentName: string;
  offer: ScholarshipOffer | null;
  onReserve: () => void;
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
            note: "Founding price for this course",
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
            Scholarship Test complete · Your Readiness Report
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
            Your answers show what is already solid and what to work on next.
            The detailed report is emailed to the address you registered.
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
            {readinessNote(
              result.percentage,
              course === "Common test" ? "" : course,
            )}
          </p>
        </div>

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
                  We&apos;ll go through your plan and your price together in the
                  free parent session.
                </p>
              </div>
            </div>
          ) : null}
          <div className="sk-report-cta">
            <a
              href="https://cal.com/chirag-dang-bljnqt"
              target="_blank"
              rel="noopener noreferrer"
              className="public-button public-button--orange"
            >
              Book the free parent session
            </a>
            <button
              type="button"
              className="public-button sk-ghost"
              onClick={onReserve}
            >
              Reserve my seat
            </button>
          </div>
          <p className="sk-hold">
            Your rewards are held for <b>7 days</b>. Book your session to keep
            them.
          </p>
        </div>
      </div>
    </div>
  );
}

export function FullReport({ onOpen }: { onOpen: () => void }) {
  return (
    <section className="sk-pdf-wrap" aria-labelledby="diagnostic-report-title">
      <h2 id="diagnostic-report-title" className="sk-pdf-title">
        Full report
      </h2>
      <p className="sk-pdf-lead">
        Topic scores and the question-by-question report are emailed to you.
        They are not loaded on this page.
      </p>
      <div className="sk-pdf-split">
        <ul
          className="sk-topic-grid"
          aria-label="Topics on the Scholarship Test"
        >
          {TOPICS.map((topic) => (
            <li key={topic} className="sk-bar">
              <label>
                {topic}
                <span className="sk-redact" aria-hidden="true" />
              </label>
              <i className="sk-redact-bar" aria-hidden="true">
                <u />
              </i>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="sk-pdf"
          onClick={onOpen}
          aria-label="View the full report. Tell us a question and a time that works."
        >
          <span className="sk-pdf-stage" aria-hidden="true">
            <span className="sk-pdf-sheet sk-pdf-sheet--back" />
            <span className="sk-pdf-sheet">
              <span className="sk-pdf-mast">
                <i />
                <i />
              </span>
              {["one", "two", "three", "four"].map((block) => (
                <span key={block} className="sk-pdf-block">
                  <b />
                  <i />
                  <i />
                  <i />
                </span>
              ))}
            </span>
          </span>
          <span className="sk-pdf-cta">
            <b>View the report</b>
            <small>Tell us a question and a time that works.</small>
          </span>
        </button>
      </div>
    </section>
  );
}
