function CameraIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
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

export default function HeroScores() {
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
        <circle cx="260" cy="590" r="5" fill="#9fc0ee" />
        <rect
          x="440"
          y="40"
          width="14"
          height="6"
          rx="2"
          fill="#9fc0ee"
          transform="rotate(30 447 43)"
        />
        <rect
          x="120"
          y="560"
          width="14"
          height="6"
          rx="2"
          fill="#e0532c"
          transform="rotate(-25 127 563)"
        />
        <rect
          x="580"
          y="470"
          width="12"
          height="5"
          rx="2"
          fill="#f6b5d0"
          transform="rotate(50 586 472)"
        />
      </svg>

      <article className="me-rcard me-rcard-1">
        <div className="me-score-top">
          <div className="me-photo">
            <CameraIcon size={24} />
          </div>
          <div className="me-score-name">
            <span className="me-phtext">Student Name</span>
            <small>AP Calculus BC · 2026</small>
          </div>
        </div>
        <div className="me-score-row">
          <span>AP Score</span>
          <span className="me-big-score">
            5<sub>/5</sub>
          </span>
        </div>
      </article>

      <article className="me-rcard me-rcard-2">
        <div className="me-stamp">
          <div>
            <b>5</b>
            AP SCORE
          </div>
        </div>
        <div className="me-score-top">
          <div className="me-photo me-photo-lg">
            <CameraIcon size={30} />
          </div>
          <div className="me-score-name me-score-name-lg">
            <span className="me-phtext">Student Name</span>
            <small>AP Calculus AB · 2026</small>
            <small>School, State</small>
          </div>
        </div>
        <div className="me-score-row">
          <span>AP Score</span>
          <span className="me-big-score">
            5<sub>/5</sub>
          </span>
        </div>
        <p className="me-score-quote">
          <span className="me-phtext">
            “A short line from the student or parent about their experience goes
            here.”
          </span>
        </p>
      </article>

      <article className="me-rcard me-rcard-3">
        <div className="me-score-top">
          <div className="me-photo">
            <CameraIcon size={24} />
          </div>
          <div className="me-score-name">
            <span className="me-phtext">Student Name</span>
            <small>AP Precalculus · 2026</small>
          </div>
        </div>
        <div className="me-score-row">
          <span>AP Score</span>
          <span className="me-big-score">
            4<sub>/5</sub>
          </span>
        </div>
      </article>
    </div>
  );
}
