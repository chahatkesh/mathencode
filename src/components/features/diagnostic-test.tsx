"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Clock3, Flag, Loader2, Maximize, Minus, X } from "lucide-react";
import "~/styles/public-learning.css";
import "~/styles/scholarship.css";
import { BookDemoButton } from "~/components/layout/book-demo-button";
import {
  ReadinessReport,
  SamplePractice,
  FlowSteps,
  ScholarshipLanding,
  TestReady,
} from "~/components/features/scholarship-screens";
import { firstName, type ScholarshipOffer } from "~/lib/scholarship";
import { COUNTRY_CODES } from "~/data/countries";
import { formatClock } from "~/lib/duration";
import { studentContactError } from "~/lib/validations";
import { normalizePhoneInput } from "~/lib/phone-input";
import type {
  DiagnosticAnswerReview,
  DiagnosticQuestionPublic,
  DiagnosticReport,
  DiagnosticResult,
  DiagnosticTestPublic,
} from "~/types";

export type DiagnosticContext = {
  storageKey: string;
  title: string;
  attemptPath: string;
  scorePath: string;
  submitPath: string;
};

type Phase = "register" | "ready" | "samples" | "question" | "result";

function testUnavailable(mode: "scholarship" | "course", message?: string) {
  const fallback =
    mode === "scholarship"
      ? "This Scholarship Test is not available."
      : "This diagnostic test is not available.";
  if (!message || message === "This diagnostic test is not available.") {
    return fallback;
  }
  return message;
}

function storageKey(key: string) {
  return `mathencode-diagnostic-${key}`;
}

function readSaved(key: string) {
  try {
    const raw = sessionStorage.getItem(storageKey(key));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return {};
    return parsed;
  } catch {
    return {};
  }
}

function isSessionPhase(phase: Phase) {
  return phase === "question";
}

function scoreStorageKey(key: string) {
  return `${storageKey(key)}-score`;
}

function isSavedResult(value: unknown): value is DiagnosticResult {
  if (!value || typeof value !== "object") return false;
  const result = value as DiagnosticResult;
  return (
    typeof result.courseTitle === "string" &&
    typeof result.testTitle === "string" &&
    typeof result.totalQuestions === "number" &&
    typeof result.correct === "number" &&
    typeof result.incorrect === "number" &&
    typeof result.unanswered === "number" &&
    typeof result.percentage === "number" &&
    typeof result.durationSeconds === "number" &&
    typeof result.timeLimitMinutes === "number"
  );
}

function readSavedScore(key: string) {
  try {
    const raw = sessionStorage.getItem(scoreStorageKey(key));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      attemptToken?: unknown;
      result?: unknown;
    };
    if (
      !parsed ||
      typeof parsed.attemptToken !== "string" ||
      !/^[a-f0-9]{64}$/.test(parsed.attemptToken) ||
      !isSavedResult(parsed.result)
    ) {
      return null;
    }
    return { attemptToken: parsed.attemptToken, result: parsed.result };
  } catch {
    return null;
  }
}

function prefersImmersiveShell() {
  return window.matchMedia("(max-width: 767px)").matches;
}

function readFlags(key: string) {
  try {
    const raw = sessionStorage.getItem(`${storageKey(key)}-flags`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return {};
    const flags: Record<string, boolean> = {};
    for (const [id, value] of Object.entries(parsed)) {
      if (value === true) flags[id] = true;
    }
    return flags;
  } catch {
    return {};
  }
}

function questionTileLabel(
  number: number,
  status: { answered: boolean; flagged: boolean },
) {
  return [
    `Question ${number}`,
    status.flagged ? "flagged" : "",
    status.answered ? "answered" : "not answered",
  ]
    .filter(Boolean)
    .join(", ");
}

function QuestionMap({
  questions,
  answers,
  flagged,
  currentIndex,
  onJump,
  footer,
}: {
  questions: DiagnosticQuestionPublic[];
  answers: Record<string, number | null>;
  flagged: Record<string, boolean>;
  currentIndex: number | null;
  onJump: (index: number) => void;
  footer?: React.ReactNode;
}) {
  return (
    <nav
      id="diagnostic-questions"
      className="diagnostic-qnav"
      aria-label="Questions"
    >
      <div>
        <h2 className="diagnostic-qnav-title">Your questions</h2>
      </div>
      <div className="diagnostic-qnav-grid">
        {questions.map((item, itemIndex) => {
          const answered = typeof answers[item.id] === "number";
          const isFlagged = Boolean(flagged[item.id]);
          const current = currentIndex === itemIndex;
          return (
            <button
              key={item.id}
              type="button"
              className={[
                "diagnostic-qnav-item",
                answered ? "diagnostic-qnav-item--answered" : "",
                isFlagged ? "diagnostic-qnav-item--flagged" : "",
                current ? "diagnostic-qnav-item--current" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-current={current ? "true" : undefined}
              aria-label={questionTileLabel(itemIndex + 1, {
                answered,
                flagged: isFlagged,
              })}
              onClick={() => onJump(itemIndex)}
            >
              {itemIndex + 1}
            </button>
          );
        })}
      </div>
      <ul className="diagnostic-qnav-legend" aria-label="Question status">
        {currentIndex !== null ? (
          <li>
            <span
              className="diagnostic-qnav-swatch diagnostic-qnav-swatch--current"
              aria-hidden="true"
            />
            Current
          </li>
        ) : null}
        <li>
          <span
            className="diagnostic-qnav-swatch diagnostic-qnav-swatch--answered"
            aria-hidden="true"
          />
          Answered
        </li>
        <li>
          <span
            className="diagnostic-qnav-swatch diagnostic-qnav-swatch--flagged"
            aria-hidden="true"
          />
          Flagged
        </li>
        <li>
          <span className="diagnostic-qnav-swatch" aria-hidden="true" />
          Not yet
        </li>
      </ul>
      {footer}
    </nav>
  );
}

function AnswerReport({ questions }: { questions: DiagnosticAnswerReview[] }) {
  return (
    <section
      aria-labelledby="diagnostic-report-title"
      className="diagnostic-report"
    >
      <div>
        <h2
          id="diagnostic-report-title"
          tabIndex={-1}
          className="diagnostic-heading"
        >
          Full report
        </h2>
        <p className="public-lead mt-3">
          Each question, your answer, and the correct one.
        </p>
      </div>
      {questions.map((item, itemIndex) => {
        const status = item.isCorrect
          ? "Correct"
          : item.selectedIndex === null
            ? "Unanswered"
            : "Incorrect";
        const StatusIcon = item.isCorrect
          ? Check
          : item.selectedIndex === null
            ? Minus
            : X;
        return (
          <article key={item.questionId} className="diagnostic-report-item">
            <div className="diagnostic-report-head">
              <p className="public-eyebrow">Question {itemIndex + 1}</p>
              <span
                className={`diagnostic-report-status diagnostic-report-status--${
                  item.isCorrect
                    ? "correct"
                    : item.selectedIndex === null
                      ? "open"
                      : "incorrect"
                }`}
              >
                <StatusIcon size={14} aria-hidden="true" />
                {status}
              </span>
            </div>
            <h3>{item.prompt}</h3>
            <ul className="diagnostic-report-options">
              {item.options.map((option, optionIndex) => {
                const selected = item.selectedIndex === optionIndex;
                const correct = item.correctIndex === optionIndex;
                return (
                  <li
                    key={optionIndex}
                    className={[
                      "diagnostic-report-option",
                      correct ? "diagnostic-report-option--correct" : "",
                      selected ? "diagnostic-report-option--selected" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <span className="diagnostic-option-letter">
                      {String.fromCharCode(65 + optionIndex)}
                    </span>
                    <span className="min-w-0 flex-1 break-words">{option}</span>
                    {correct || selected ? (
                      <span className="diagnostic-report-tags">
                        {correct ? <span>Correct answer</span> : null}
                        {selected ? <span>Your answer</span> : null}
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            {item.selectedIndex === null ? (
              <p className="diagnostic-report-note">
                You did not select an answer.
              </p>
            ) : null}
            {item.explanation ? (
              <div className="diagnostic-report-explanation">
                <p className="public-eyebrow">Explanation</p>
                <p>{item.explanation}</p>
              </div>
            ) : null}
          </article>
        );
      })}
    </section>
  );
}

export default function DiagnosticTest({
  context,
  test: initialTest,
  mode = "course",
  offer = null,
}: {
  context: DiagnosticContext;
  test: DiagnosticTestPublic;
  mode?: "scholarship" | "course";
  offer?: ScholarshipOffer | null;
}) {
  const shellRef = useRef<HTMLDivElement>(null);
  const enteredAt = useRef(0);
  const [phase, setPhase] = useState<Phase>(
    mode === "scholarship" ? "register" : "ready",
  );
  const [agreed, setAgreed] = useState(false);
  const [checks, setChecks] = useState({
    quiet: false,
    paper: false,
    own: false,
  });
  const [paused, setPaused] = useState(false);
  const [test, setTest] = useState(initialTest);
  const [attemptToken, setAttemptToken] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const autoSubmitted = useRef(false);
  const startingRef = useRef(false);
  const submitRef = useRef<() => Promise<void>>(async () => undefined);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [report, setReport] = useState<DiagnosticAnswerReview[] | null>(null);
  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [countryName, setCountryName] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [countryQuery, setCountryQuery] = useState("");
  const [countryOpen, setCountryOpen] = useState(false);
  const [queryMessage, setQueryMessage] = useState("");
  const [queryError, setQueryError] = useState("");
  const [querySending, setQuerySending] = useState(false);
  const [querySent, setQuerySent] = useState(false);

  useEffect(() => {
    const saved = readSavedScore(context.storageKey);
    if (!saved) return;
    // The saved score lives in sessionStorage, which is only available after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAttemptToken(saved.attemptToken);
    setResult(saved.result);
    setPhase("result");
  }, [context.storageKey]);

  useEffect(() => {
    if (!report) return;
    document.getElementById("diagnostic-report-title")?.focus();
  }, [report]);

  const question = test.questions[index];
  const inSession = isSessionPhase(phase) || starting;

  const countryMatches = useMemo(() => {
    const needle = countryQuery.trim().toLowerCase();
    const pool = needle
      ? COUNTRY_CODES.filter(
          (country) =>
            country.name.toLowerCase().includes(needle) ||
            country.code.includes(needle),
        )
      : COUNTRY_CODES;
    return pool.slice(0, 8);
  }, [countryQuery]);

  useEffect(() => {
    if (!inSession) return;

    function pauseIfLeft() {
      if (Date.now() - enteredAt.current < 800) return;
      const shell = shellRef.current;
      const leftFullscreen =
        !prefersImmersiveShell() &&
        document.fullscreenEnabled &&
        document.fullscreenElement !== shell;
      if (document.hidden || leftFullscreen) setPaused(true);
    }

    document.addEventListener("visibilitychange", pauseIfLeft);
    document.addEventListener("fullscreenchange", pauseIfLeft);
    return () => {
      document.removeEventListener("visibilitychange", pauseIfLeft);
      document.removeEventListener("fullscreenchange", pauseIfLeft);
    };
  }, [inSession]);

  useEffect(() => {
    if (!startedAt || !test.timeLimitMinutes) return;
    if (phase !== "question") return;
    const end =
      new Date(startedAt).getTime() + test.timeLimitMinutes * 60 * 1000;
    function tick(fromInterval: boolean) {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setRemainingSeconds(seconds);
      if (fromInterval && seconds === 0 && !autoSubmitted.current) {
        autoSubmitted.current = true;
        void submitRef.current();
      }
    }
    tick(false);
    const timer = window.setInterval(() => tick(true), 250);
    return () => window.clearInterval(timer);
  }, [phase, startedAt, test.timeLimitMinutes]);

  useEffect(() => {
    if (phase !== "question") return;
    sessionStorage.setItem(
      storageKey(context.storageKey),
      JSON.stringify(answers),
    );
    sessionStorage.setItem(
      `${storageKey(context.storageKey)}-flags`,
      JSON.stringify(flagged),
    );
  }, [answers, flagged, context.storageKey, phase]);

  async function requestShellFullscreen() {
    const shell = shellRef.current;
    if (!shell || !document.fullscreenEnabled || !shell.requestFullscreen) {
      return true;
    }
    if (document.fullscreenElement === shell) return true;
    try {
      await shell.requestFullscreen();
      return true;
    } catch (fullscreenError) {
      console.error("Full screen request failed:", fullscreenError);
      return false;
    }
  }

  async function startFromIntro() {
    if (startingRef.current) return;
    startingRef.current = true;
    setError("");
    try {
      if (!prefersImmersiveShell()) {
        const entered = await requestShellFullscreen();
        if (!entered) {
          setError(
            "Full screen is required. Allow full screen in your browser, then try again.",
          );
          return;
        }
      }
      enteredAt.current = Date.now();
      setPaused(false);
      const started = await begin();
      if (!started) await leaveFullscreen();
    } finally {
      startingRef.current = false;
    }
  }

  async function resumeFullscreen() {
    if (document.hidden) return;
    if (!prefersImmersiveShell()) {
      const entered = await requestShellFullscreen();
      if (!entered) return;
    }
    enteredAt.current = Date.now();
    setPaused(false);
  }

  async function begin() {
    setStarting(true);
    setError("");
    try {
      const response = await fetch(context.attemptPath, { method: "POST" });
      const body = (await response.json()) as {
        success?: boolean;
        message?: string;
        data?: {
          attemptToken: string;
          startedAt: string;
          test: DiagnosticTestPublic;
        };
      };
      if (!response.ok || !body.success || !body.data) {
        setError(testUnavailable(mode, body.message));
        return false;
      }
      const nextTest = body.data.test;
      const saved = readSaved(context.storageKey);
      const savedFlags = readFlags(context.storageKey);
      const nextAnswers: Record<string, number | null> = {};
      const nextFlags: Record<string, boolean> = {};
      for (const item of nextTest.questions) {
        const previous = saved[item.id];
        nextAnswers[item.id] =
          typeof previous === "number" && previous >= 0 && previous <= 3
            ? previous
            : null;
        if (savedFlags[item.id]) nextFlags[item.id] = true;
      }
      setTest(nextTest);
      setAnswers(nextAnswers);
      setFlagged(nextFlags);
      setAttemptToken(body.data.attemptToken);
      setStartedAt(body.data.startedAt);
      autoSubmitted.current = false;
      setIndex(0);
      if (nextTest.questions.length === 0) {
        setError(testUnavailable(mode));
        return false;
      }
      sessionStorage.removeItem(scoreStorageKey(context.storageKey));
      setPhase("question");
      return true;
    } catch (beginError) {
      console.error("Error starting diagnostic test:", beginError);
      setError("Something went wrong. Try again.");
      return false;
    } finally {
      setStarting(false);
    }
  }

  function selectAnswer(optionIndex: number) {
    if (!question || paused) return;
    setAnswers((current) => ({ ...current, [question.id]: optionIndex }));
  }

  function toggleFlag() {
    if (!question || paused) return;
    const id = question.id;
    setFlagged((current) => {
      const next = { ...current };
      if (next[id]) delete next[id];
      else next[id] = true;
      return next;
    });
  }

  function openQuestion(nextIndex: number) {
    setIndex(nextIndex);
    setPhase("question");
    shellRef.current?.scrollTo({ top: 0 });
  }

  async function leaveFullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => undefined);
    }
  }

  async function submitTest() {
    if (!attemptToken || submitting || phase === "result") return;
    setSubmitting(true);
    setFormError("");
    try {
      const response = await fetch(context.scorePath, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptToken,
          answers: test.questions.map((item) => ({
            questionId: item.id,
            selectedIndex: answers[item.id] ?? null,
          })),
        }),
      });
      const body = (await response.json()) as {
        success?: boolean;
        message?: string;
        data?: DiagnosticResult;
      };
      if (
        !response.ok ||
        !body.success ||
        !body.data ||
        !isSavedResult(body.data)
      ) {
        autoSubmitted.current = false;
        setPaused(false);
        setFormError(body.message || "Could not submit the test.");
        return;
      }
      sessionStorage.removeItem(storageKey(context.storageKey));
      sessionStorage.removeItem(`${storageKey(context.storageKey)}-flags`);
      sessionStorage.setItem(
        scoreStorageKey(context.storageKey),
        JSON.stringify({ attemptToken, result: body.data }),
      );
      setResult(body.data);
      setReport(null);
      setPaused(false);
      setPhase("result");
      await leaveFullscreen();
      if (mode === "scholarship") await persistContact();
    } catch (submitError) {
      console.error("Error submitting diagnostic test:", submitError);
      autoSubmitted.current = false;
      setPaused(false);
      setFormError("Could not submit the test. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function persistContact() {
    if (!attemptToken || report) return;
    const contactError = studentContactError({
      studentName,
      email: studentEmail,
      country: countryName,
      countryCode,
      contactNumber,
    });
    if (contactError) {
      setFormError(contactError);
      return;
    }
    setFormError("");
    try {
      const response = await fetch(context.submitPath, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptToken,
          studentName,
          email: studentEmail,
          country: countryName,
          countryCode,
          contactNumber,
        }),
      });
      const body = (await response.json()) as {
        success?: boolean;
        message?: string;
        data?: DiagnosticReport;
      };
      if (
        !response.ok ||
        !body.success ||
        !body.data ||
        !Array.isArray(body.data.questions)
      ) {
        setFormError(body.message || "Could not open the report.");
        return;
      }
      setResult(body.data);
      setReport(body.data.questions);
    } catch (unlockError) {
      console.error("Error opening diagnostic report:", unlockError);
      setFormError("Could not open the report. Try again.");
    }
  }

  function continueRegistration(event: React.FormEvent) {
    event.preventDefault();
    if (!agreed) {
      setFormError("Agree to the privacy policy to continue.");
      return;
    }
    const contactError = studentContactError({
      studentName,
      email: studentEmail,
      country: countryName,
      countryCode,
      contactNumber,
    });
    if (contactError) {
      setFormError(contactError);
      return;
    }
    setFormError("");
    setPhase("ready");
  }

  async function unlockReport(event: React.FormEvent) {
    event.preventDefault();
    if (!attemptToken || submitting || report) return;
    setSubmitting(true);
    try {
      await persistContact();
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    submitRef.current = submitTest;
  });

  async function sendQuery(event: React.FormEvent) {
    event.preventDefault();
    if (querySending || !result) return;
    const email = studentEmail.trim();
    if (!queryMessage.trim()) {
      setQueryError("Write your question.");
      return;
    }
    if (!email) {
      setQueryError("Could not send your question. Try again.");
      return;
    }
    setQuerySending(true);
    setQueryError("");
    try {
      const response = await fetch("/api/submit-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: studentName,
          email,
          contactNumber: `${countryCode} ${contactNumber.replace(/\D/g, "")}`,
          countryCode,
          message: `Diagnostic query for ${result.courseTitle} (${result.testTitle}). Score: ${result.percentage}%.\n\n${queryMessage.trim()}`,
        }),
      });
      const body = (await response.json()) as {
        success?: boolean;
        message?: string;
      };
      if (!response.ok || !body.success) {
        setQueryError(body.message || "Could not send your question.");
        return;
      }
      setQuerySent(true);
      setQueryMessage("");
    } catch (queryFailure) {
      console.error("Error sending diagnostic query:", queryFailure);
      setQueryError("Could not send your question. Try again.");
    } finally {
      setQuerySending(false);
    }
  }

  const shellClass = inSession
    ? "diagnostic-shell diagnostic-shell--active sk-session"
    : "diagnostic-shell";
  const questionFlagged = Boolean(question && flagged[question.id]);
  const progress =
    test.questions.length > 0 ? ((index + 1) / test.questions.length) * 100 : 0;
  const who = [
    firstName(studentName),
    offer?.courseTitle ??
      (mode === "scholarship" ? "Scholarship Test" : context.title),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div ref={shellRef} className={shellClass}>
      {inSession ? (
        <header className="sk-session-bar">
          <div className="site-container diagnostic-session-header">
            <div className="diagnostic-brand">
              <Image
                src="/logo_color.svg"
                alt=""
                width={28}
                height={28}
                unoptimized
                className="h-7 w-auto shrink-0"
              />
              <span>
                Math<span className="diagnostic-brand-accent">Encode</span>
              </span>
            </div>
            {remainingSeconds !== null ? (
              <div
                className={`sk-timer ${remainingSeconds <= 60 ? "is-urgent" : ""}`}
                role="timer"
                aria-label="Time remaining"
                aria-live="polite"
              >
                <Clock3 size={16} aria-hidden="true" />
                {formatClock(remainingSeconds)}
                <small>left</small>
              </div>
            ) : null}
            <span className="sk-who">{who}</span>
          </div>
        </header>
      ) : null}
      {inSession && test.questions.length > 0 ? (
        <div className="sk-progress" aria-hidden="true">
          <i style={{ width: `${progress}%` }} />
        </div>
      ) : null}
      <div
        className={
          inSession
            ? "diagnostic-session-content diagnostic-session-content--wide"
            : "site-container sk-page"
        }
      >
        {paused && inSession ? (
          <section
            aria-labelledby="diagnostic-paused-title"
            className="diagnostic-card diagnostic-pause"
          >
            <span className="diagnostic-icon-tile">
              <Maximize size={28} aria-hidden="true" />
            </span>
            <h1
              id="diagnostic-paused-title"
              className="diagnostic-heading mt-5"
            >
              Stay on this test
            </h1>
            <p className="public-lead mt-4">
              <span className="md:hidden">
                The test is paused because you left this tab. Come back to
                continue.
              </span>
              <span className="hidden md:inline">
                The test is paused because you left full screen or switched
                tabs. Come back to this screen to continue.
              </span>
            </p>
            <button
              type="button"
              onClick={() => void resumeFullscreen()}
              className="public-button public-button--orange mt-7"
            >
              <span className="md:hidden">Continue test</span>
              <span className="hidden md:inline">Return to full screen</span>
            </button>
          </section>
        ) : null}

        {!paused && starting && phase === "ready" ? (
          <section
            aria-live="polite"
            className="diagnostic-card diagnostic-pause"
          >
            <Loader2
              className="mx-auto size-8 animate-spin"
              aria-hidden="true"
            />
            <h1 className="diagnostic-heading mt-5">Starting the test</h1>
          </section>
        ) : null}

        {!paused &&
        !starting &&
        phase === "register" &&
        mode === "scholarship" ? (
          <ScholarshipLanding
            offer={offer}
            minutes={test.timeLimitMinutes}
            questionCount={test.questions.length}
            preview={test.questions[0] ?? null}
            closesLabel={offer?.startLabel ?? null}
          >
            <form
              className="sk-card"
              onSubmit={continueRegistration}
              noValidate
            >
              <p className="sk-badge">Takes 1 minute</p>
              <FlowSteps step="register" />
              <h2>Register for the test</h2>
              <p className="sk-sub">
                Your Readiness Report is saved with the parent email below.
              </p>
              <p className="sk-group">Student</p>
              <div className="sk-row">
                <label className="diagnostic-label" htmlFor="student-name">
                  Full name
                  <input
                    id="student-name"
                    value={studentName}
                    onChange={(event) => setStudentName(event.target.value)}
                    className="diagnostic-input"
                    autoComplete="name"
                    placeholder="e.g. Alex Carter"
                    required
                  />
                </label>
                <div className="relative">
                  <label className="diagnostic-label" htmlFor="student-country">
                    Country
                    <input
                      id="student-country"
                      value={countryOpen ? countryQuery : countryName}
                      onChange={(event) => {
                        setCountryQuery(event.target.value);
                        setCountryName("");
                        setCountryCode("");
                        setCountryOpen(true);
                      }}
                      onFocus={() => {
                        setCountryQuery(countryName);
                        setCountryOpen(true);
                      }}
                      onBlur={() => {
                        window.setTimeout(() => setCountryOpen(false), 150);
                      }}
                      className="diagnostic-input"
                      autoComplete="country-name"
                      placeholder="Select"
                      required
                    />
                  </label>
                  {countryOpen ? (
                    <ul className="diagnostic-country-menu">
                      {countryMatches.length === 0 ? (
                        <li className="diagnostic-muted px-4 py-3">
                          No matching country
                        </li>
                      ) : (
                        countryMatches.map((country) => (
                          <li key={`${country.country}-${country.name}`}>
                            <button
                              type="button"
                              className="diagnostic-country-option"
                              onMouseDown={(event) => event.preventDefault()}
                              onClick={() => {
                                setCountryName(country.name);
                                setCountryCode(country.code);
                                setCountryQuery(country.name);
                                setCountryOpen(false);
                              }}
                            >
                              <span>
                                {country.flag} {country.name}
                              </span>
                              <span className="diagnostic-muted shrink-0">
                                {country.code}
                              </span>
                            </button>
                          </li>
                        ))
                      )}
                    </ul>
                  ) : null}
                </div>
              </div>
              <p className="sk-group">Parent</p>
              <div className="sk-row">
                <label className="diagnostic-label" htmlFor="student-email">
                  Parent email
                  <input
                    id="student-email"
                    type="email"
                    value={studentEmail}
                    onChange={(event) => setStudentEmail(event.target.value)}
                    className="diagnostic-input"
                    autoComplete="email"
                    placeholder="name@email.com"
                    required
                  />
                </label>
                <label className="diagnostic-label" htmlFor="student-phone">
                  Phone / WhatsApp
                  <div className="diagnostic-phone">
                    <span className="diagnostic-country-code">
                      {countryCode || "+"}
                    </span>
                    <input
                      id="student-phone"
                      type="tel"
                      value={contactNumber}
                      onChange={(event) =>
                        setContactNumber(
                          normalizePhoneInput(event.target.value),
                        )
                      }
                      className="diagnostic-input"
                      inputMode="tel"
                      autoComplete="tel-national"
                      placeholder="Phone number"
                      required
                    />
                  </div>
                </label>
              </div>
              <label className="sk-consent">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(event) => setAgreed(event.target.checked)}
                />
                <span>
                  I&apos;m the parent or guardian, or I have their permission,
                  and I agree to the <Link href="/privacy">privacy policy</Link>
                  .
                </span>
              </label>
              {formError ? (
                <p role="alert" className="diagnostic-error">
                  {formError}
                </p>
              ) : null}
              <button
                type="submit"
                className="public-button public-button--orange"
              >
                Continue <span aria-hidden="true">→</span>
              </button>
              <div className="sk-alt">
                Prefer to talk first?{" "}
                <BookDemoButton>Book a free parent call</BookDemoButton>
              </div>
            </form>
          </ScholarshipLanding>
        ) : null}

        {!paused && !starting && phase === "ready" ? (
          <TestReady
            mode={mode}
            offer={offer}
            studentName={studentName}
            minutes={test.timeLimitMinutes}
            questionCount={test.questions.length}
            checks={checks}
            onToggle={(key) =>
              setChecks((current) => ({ ...current, [key]: !current[key] }))
            }
            onStart={() => void startFromIntro()}
            onSamples={
              mode === "scholarship" ? () => setPhase("samples") : undefined
            }
            starting={starting}
            error={error}
          />
        ) : null}

        {!paused && phase === "samples" ? (
          <SamplePractice onBack={() => setPhase("ready")} />
        ) : null}

        {!paused && phase === "question" && question ? (
          <div className="sk-work">
            <section
              className="sk-question"
              aria-labelledby="diagnostic-question-title"
            >
              <div className="sk-qhead">
                <span>
                  Question {index + 1} of {test.questions.length}
                </span>
                <button
                  type="button"
                  className={questionFlagged ? "sk-flag is-on" : "sk-flag"}
                  aria-pressed={questionFlagged}
                  onClick={toggleFlag}
                >
                  <Flag size={14} aria-hidden="true" />
                  {questionFlagged ? "Flagged" : "Flag for review"}
                </button>
              </div>
              <h1 id="diagnostic-question-title" className="sk-prompt">
                {question.prompt}
              </h1>
              <div
                className="sk-options"
                role="radiogroup"
                aria-label="Answer options"
              >
                {question.options.map((option, optionIndex) => {
                  const selected = answers[question.id] === optionIndex;
                  return (
                    <button
                      key={optionIndex}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => selectAnswer(optionIndex)}
                      className={selected ? "sk-option is-on" : "sk-option"}
                    >
                      <i>{String.fromCharCode(65 + optionIndex)}</i>
                      {option}
                    </button>
                  );
                })}
              </div>
              <nav className="sk-qnav" aria-label="Question navigation">
                <button
                  type="button"
                  onClick={() => openQuestion(Math.max(0, index - 1))}
                  disabled={index === 0}
                  className="public-button public-button--outline"
                >
                  ← Previous
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openQuestion(Math.min(test.questions.length - 1, index + 1))
                  }
                  disabled={index === test.questions.length - 1}
                  className="public-button public-button--dark"
                >
                  Next →
                </button>
              </nav>
            </section>
            <QuestionMap
              questions={test.questions}
              answers={answers}
              flagged={flagged}
              currentIndex={index}
              onJump={openQuestion}
              footer={
                <>
                  {formError ? (
                    <p role="alert" className="diagnostic-error">
                      {formError}
                    </p>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => void submitTest()}
                    disabled={submitting}
                    className="public-button public-button--orange"
                  >
                    {submitting ? "Submitting" : "Submit test"}
                  </button>
                  <p className="diagnostic-muted text-center text-xs">
                    You can submit any time. Unanswered counts as zero.
                  </p>
                </>
              }
            />
          </div>
        ) : null}

        {phase === "result" && result ? (
          <div>
            <ReadinessReport
              mode={mode}
              result={result}
              studentName={studentName}
              offer={offer}
              contact={
                !report &&
                (mode !== "scholarship" || !submitting || formError) ? (
                  <form
                    id="diagnostic-report-form"
                    onSubmit={unlockReport}
                    className="sk-followup"
                    noValidate
                  >
                    <h2>Your details</h2>
                    <p className="sk-sub">
                      Add your name, email, and phone number to open the full
                      report.
                    </p>
                    <div className="mt-4 space-y-4">
                      <label className="diagnostic-label" htmlFor="report-name">
                        Full name
                        <input
                          id="report-name"
                          value={studentName}
                          onChange={(event) =>
                            setStudentName(event.target.value)
                          }
                          className="diagnostic-input"
                          autoComplete="name"
                          required
                        />
                      </label>
                      <label
                        className="diagnostic-label"
                        htmlFor="report-email"
                      >
                        Email
                        <input
                          id="report-email"
                          type="email"
                          value={studentEmail}
                          onChange={(event) =>
                            setStudentEmail(event.target.value)
                          }
                          className="diagnostic-input"
                          autoComplete="email"
                          required
                        />
                      </label>
                      <div className="relative">
                        <label
                          className="diagnostic-label"
                          htmlFor="report-country"
                        >
                          Country
                          <input
                            id="report-country"
                            value={countryOpen ? countryQuery : countryName}
                            onChange={(event) => {
                              setCountryQuery(event.target.value);
                              setCountryName("");
                              setCountryCode("");
                              setCountryOpen(true);
                            }}
                            onFocus={() => {
                              setCountryQuery(countryName);
                              setCountryOpen(true);
                            }}
                            onBlur={() => {
                              window.setTimeout(
                                () => setCountryOpen(false),
                                150,
                              );
                            }}
                            className="diagnostic-input"
                            autoComplete="country-name"
                            placeholder="Start typing a country"
                            required
                          />
                        </label>
                        {countryOpen ? (
                          <ul className="diagnostic-country-menu">
                            {countryMatches.length === 0 ? (
                              <li className="diagnostic-muted px-4 py-3">
                                No matching country
                              </li>
                            ) : (
                              countryMatches.map((country) => (
                                <li key={`${country.country}-${country.name}`}>
                                  <button
                                    type="button"
                                    className="diagnostic-country-option"
                                    onMouseDown={(event) =>
                                      event.preventDefault()
                                    }
                                    onClick={() => {
                                      setCountryName(country.name);
                                      setCountryCode(country.code);
                                      setCountryQuery(country.name);
                                      setCountryOpen(false);
                                    }}
                                  >
                                    <span>
                                      {country.flag} {country.name}
                                    </span>
                                    <span className="diagnostic-muted shrink-0">
                                      {country.code}
                                    </span>
                                  </button>
                                </li>
                              ))
                            )}
                          </ul>
                        ) : null}
                      </div>
                      <label
                        className="diagnostic-label"
                        htmlFor="report-phone"
                      >
                        Mobile number
                        <div className="diagnostic-phone">
                          <span className="diagnostic-country-code">
                            {countryCode || "+"}
                          </span>
                          <input
                            id="report-phone"
                            type="tel"
                            value={contactNumber}
                            onChange={(event) =>
                              setContactNumber(
                                normalizePhoneInput(event.target.value),
                              )
                            }
                            className="diagnostic-input"
                            inputMode="tel"
                            autoComplete="tel-national"
                            required
                          />
                        </div>
                      </label>
                    </div>
                    {formError ? (
                      <p role="alert" className="diagnostic-error mt-4">
                        {formError}
                      </p>
                    ) : null}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="public-button public-button--orange mt-5"
                    >
                      {submitting ? "Opening report" : "See full report"}
                    </button>
                  </form>
                ) : null
              }
            />
            {report ? <AnswerReport questions={report} /> : null}
            {report ? (
              <form
                onSubmit={sendQuery}
                className="sk-followup"
                aria-labelledby="diagnostic-query-title"
                noValidate
              >
                <h2 id="diagnostic-query-title">Have a question?</h2>
                <p className="sk-sub">
                  We will reply at {studentEmail.trim()}.
                </p>
                {querySent ? (
                  <p role="status">Your question was sent.</p>
                ) : (
                  <>
                    <label className="diagnostic-label" htmlFor="query-message">
                      Your question
                      <textarea
                        id="query-message"
                        value={queryMessage}
                        onChange={(event) =>
                          setQueryMessage(event.target.value)
                        }
                        className="diagnostic-input min-h-32"
                        required
                      />
                    </label>
                    {queryError ? (
                      <p role="alert" className="diagnostic-error">
                        {queryError}
                      </p>
                    ) : null}
                    <button
                      type="submit"
                      disabled={querySending || !queryMessage.trim()}
                      className="public-button public-button--orange mt-4"
                    >
                      {querySending ? "Sending" : "Send question"}
                    </button>
                  </>
                )}
              </form>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
