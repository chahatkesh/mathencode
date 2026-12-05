import { heroScores, type HeroScore } from "~/data/hero-scores";

function CameraIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <path d="M4 8h3l2-2.5h6L17 8h3v11H4z" />
      <circle cx="12" cy="13" r="3.4" />
    </svg>
  );
}

function ScoreCard({
  score,
  large = false,
  className,
}: {
  score: HeroScore;
  large?: boolean;
  className: string;
}) {
  return (
    <article className={className}>
      {large ? (
        <div className="me-stamp">
          <b>{score.score}</b>
          AP SCORE
        </div>
      ) : null}
      <div className="me-score-top">
        <div className={large ? "me-photo me-photo-lg" : "me-photo"}>
          <CameraIcon />
        </div>
        <div className="me-score-name">
          {score.name}
          <small>{score.exam} · 2026</small>
        </div>
      </div>
      <div className="me-score-row">
        <span>AP Score</span>
        <span className="me-big-score">
          {score.score}
          <sub>/5</sub>
        </span>
      </div>
    </article>
  );
}

export default function HeroScores() {
  const [top, hero, bottom] = [heroScores[0], heroScores[1], heroScores[3]];
  if (!top || !hero || !bottom) return null;

  return (
    <div className="me-scores" id="results" aria-label="Student AP scores">
      <div className="me-score-glow" aria-hidden="true" />
      <svg
        className="me-score-spark"
        viewBox="0 0 600 600"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <g fill="#ffb397">
          <path d="M80 90 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4z" />
          <path
            d="M540 140 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3z"
            fill="#e0532c"
          />
          <path d="M500 560 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" />
          <path
            d="M40 470 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z"
            fill="#e0532c"
          />
        </g>
        <circle cx="300" cy="40" r="5" fill="#e0532c" />
        <circle cx="580" cy="330" r="4" fill="#ffb397" />
        <circle cx="20" cy="260" r="4" fill="#f6b5d0" />
      </svg>
      <ScoreCard score={top} className="me-rcard me-rcard-1" />
      <ScoreCard score={hero} large className="me-rcard me-rcard-2" />
      <ScoreCard score={bottom} className="me-rcard me-rcard-3" />
    </div>
  );
}
