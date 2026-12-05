import Link from "next/link";

const steps = [
  {
    n: "1",
    label: "Step 01",
    title: "Free diagnostic",
    note: "Short MCQ test, auto-scored, showing strengths and gaps.",
    node: { left: "9.91%", top: "76.45%" },
    copy: { left: "6.47%", top: "81.71%" },
  },
  {
    n: "2",
    label: "Step 02",
    title: "Parent call",
    note: "We go through the results together and agree on a plan.",
    node: { left: "31.03%", top: "65.52%" },
    copy: { left: "27.59%", top: "70.79%" },
  },
  {
    n: "3",
    label: "Step 03",
    title: "Free demo class",
    note: "Sit in on a real live class before you enroll.",
    node: { left: "53.02%", top: "51.18%" },
    copy: { left: "49.57%", top: "56.45%" },
  },
  {
    n: "4",
    label: "Step 04",
    title: "Live classes",
    note: "Concepts first, then AP-style practice every week.",
    node: { left: "74.57%", top: "32.89%" },
    copy: { left: "71.12%", top: "38.16%" },
  },
  {
    n: "5",
    label: "Step 05",
    title: "Exam day",
    note: "Mock exams, then the real exam in May.",
    goal: true,
    node: { left: "95.26%", top: "10.39%" },
    copy: { right: "9.2%", top: "3.2%" },
  },
];

function Curve() {
  return (
    <svg
      className="journey-curve"
      viewBox="0 0 1160 640"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="journey-stroke" x1="0" x2="1">
          <stop offset="0" stopColor="#ff7a50" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="#ff7a50" />
          <stop offset="1" stopColor="#ffb397" />
        </linearGradient>
        <linearGradient id="journey-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e0532c" stopOpacity="0.28" />
          <stop offset="1" stopColor="#e0532c" stopOpacity="0" />
        </linearGradient>
        <filter id="journey-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <path
        d="M20 590 C 200 585, 300 520, 460 455 S 760 330, 900 225 S 1060 95, 1150 60 L1150 610 L20 610 Z"
        fill="url(#journey-fill)"
      />
      <path
        d="M20 590 C 200 585, 300 520, 460 455 S 760 330, 900 225 S 1060 95, 1150 60"
        fill="none"
        stroke="#ff7a50"
        strokeWidth="10"
        opacity="0.35"
        filter="url(#journey-glow)"
      />
      <path
        d="M20 590 C 200 585, 300 520, 460 455 S 760 330, 900 225 S 1060 95, 1150 60"
        fill="none"
        stroke="url(#journey-stroke)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Spark() {
  return (
    <svg className="journey-spark" viewBox="0 0 160 160" aria-hidden="true">
      <g fill="#ffb397">
        <path d="M140 20 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" />
        <path
          d="M146 120 l2.5 7 7 2.5 -7 2.5 -2.5 7 -2.5 -7 -7 -2.5 7 -2.5z"
          fill="#ff7a50"
        />
      </g>
      <circle cx="122" cy="58" r="2.4" fill="#ffd2c0" />
      <circle cx="110" cy="150" r="2.6" fill="#ffb397" />
      <rect
        x="128"
        y="88"
        width="9"
        height="4"
        rx="1.5"
        fill="#ffb397"
        transform="rotate(35 132 90)"
      />
      <rect
        x="84"
        y="4"
        width="8"
        height="3.5"
        rx="1.5"
        fill="#ffd2c0"
        transform="rotate(60 88 6)"
      />
    </svg>
  );
}

export default function About({
  courseCount: _courseCount,
  hasCommonTest = false,
}: {
  courseCount: number;
  hasCommonTest?: boolean;
}) {
  const diagnosticHref = hasCommonTest
    ? "/diagnostic/common"
    : "/courses#diagnostic";

  return (
    <section id="about-us" className="public-section">
      <div className="site-container">
        <div className="journey" id="how-it-works">
          <div className="journey-head">
            <div>
              <p className="journey-kicker">How it works</p>
              <h2>
                <span className="journey-line">Five steps from first test</span>
                <span className="journey-line">
                  to <em>a 5 on exam day.</em>
                </span>
              </h2>
            </div>
          </div>

          <div className="journey-plot">
            <Curve />
            <span className="journey-rule journey-rule--y" aria-hidden="true" />
            <span className="journey-rule journey-rule--x" aria-hidden="true" />
            <p className="journey-axis journey-axis--y">
              Confidence &amp; score ↑
            </p>
            <p className="journey-axis journey-axis--x">Jan → May</p>
            <Spark />
            <ol className="journey-steps">
              {steps.map((step) => (
                <li
                  key={step.n}
                  className={
                    step.goal
                      ? "journey-step journey-step--goal"
                      : "journey-step"
                  }
                >
                  <span
                    className={
                      step.goal
                        ? "journey-node journey-node--end"
                        : "journey-node"
                    }
                    style={step.node}
                    aria-hidden="true"
                  >
                    {step.n}
                  </span>
                  <div className="journey-copy" style={step.copy}>
                    <p className="journey-label">{step.label}</p>
                    <h3>{step.title}</h3>
                    <p>{step.note}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="journey-foot">
            <p>
              Steps <strong>1–3 are free</strong>. Enroll only when you&apos;re
              sure.
            </p>
            <Link className="journey-cta" href={diagnosticHref}>
              Start step 1: free diagnostic <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
