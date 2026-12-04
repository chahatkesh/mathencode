"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { heroScores } from "~/data/hero-scores";

const sealPoints = (() => {
  const cx = 110;
  const cy = 108;
  const spikes = 14;
  const points: string[] = [];
  for (let index = 0; index < spikes * 2; index += 1) {
    const radius = index % 2 === 0 ? 98 : 86;
    const angle = (Math.PI * index) / spikes - Math.PI / 2;
    points.push(
      `${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`,
    );
  }
  return points.join(" ");
})();

function AwardSeal() {
  return (
    <svg className="hero-score-award" viewBox="0 0 220 280" aria-hidden="true">
      <path
        d="M76 156c-6 34-20 72-16 108l26-18 12 24 14-92"
        fill="#ff8532"
        stroke="#263238"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M144 156c6 34 20 72 16 108l-26-18-12 24-14-92"
        fill="#ffb15d"
        stroke="#263238"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <polygon
        points={sealPoints}
        fill="#ffe1bd"
        stroke="#263238"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <circle
        cx="110"
        cy="108"
        r="78"
        fill="#fffaf0"
        stroke="#263238"
        strokeWidth="3.5"
      />
      <circle
        cx="110"
        cy="108"
        r="70"
        fill="none"
        stroke="#ff6700"
        strokeWidth="2.5"
      />
    </svg>
  );
}

const subscribe = () => () => {};

function subscribeReduced(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function HeroScores() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useSyncExternalStore(
    subscribeReduced,
    prefersReducedMotion,
    () => false,
  );
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!mounted || reduced || paused || heroScores.length < 2) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % heroScores.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, [mounted, paused, reduced]);

  if (heroScores.length !== 4) return null;

  return (
    <ul
      className="hero-score-rotator"
      aria-label="Student AP scores"
      tabIndex={0}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {heroScores.map((score, scoreIndex) => (
        <li
          key={score.name}
          className={
            scoreIndex === index
              ? "hero-score-card is-shown"
              : "hero-score-card"
          }
        >
          <AwardSeal />
          <p className="hero-score-name">{score.name}</p>
          <p className="hero-score-exam">{score.exam}</p>
          <p className="hero-score-value">
            <span className="hero-score-kicker">AP score </span>
            {score.score}
          </p>
        </li>
      ))}
    </ul>
  );
}
