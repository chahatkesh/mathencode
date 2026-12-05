"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { heroScores } from "~/data/hero-scores";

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

  const score = heroScores[index];
  if (!score) return null;

  return (
    <div
      className="hero-panel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <svg
        className="hero-panel-curve"
        viewBox="0 0 480 420"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="hero-panel-stroke" x1="0" x2="1" y1="1" y2="0">
            <stop offset="0" stopColor="#ff7a50" stopOpacity="0.2" />
            <stop offset="1" stopColor="#ffb397" />
          </linearGradient>
        </defs>
        <path
          d="M8 300 C 110 286, 170 190, 248 128 S 370 36, 446 22"
          fill="none"
          stroke="url(#hero-panel-stroke)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="446" cy="22" r="7" fill="#e0532c" />
        <circle
          cx="446"
          cy="22"
          r="16"
          fill="none"
          stroke="#e0532c"
          strokeOpacity="0.4"
        />
      </svg>

      <p className="hero-panel-kicker">AP scores</p>
      <div className="hero-panel-feature" key={score.name}>
        <p className="hero-panel-score">
          {score.score}
          <span>/5</span>
        </p>
        <p className="hero-panel-name">{score.name}</p>
        <p className="hero-panel-exam">{score.exam}</p>
      </div>

      <div
        className="hero-panel-switch"
        role="group"
        aria-label="Student AP scores"
      >
        {heroScores.map((item, itemIndex) => (
          <button
            key={item.name}
            type="button"
            className={itemIndex === index ? "is-active" : undefined}
            aria-pressed={itemIndex === index}
            onClick={() => setIndex(itemIndex)}
          >
            {item.name}
          </button>
        ))}
      </div>
    </div>
  );
}
