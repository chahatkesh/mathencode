import Link from "next/link";
import { outcomeStats } from "~/data/public-facts";
import JourneyName from "~/components/features/journey-name";

const steps = [
  {
    n: "1",
    label: "Step 01",
    title: "Free Scholarship Test",
    note: "Short MCQ test, auto-scored, showing strengths and gaps.",
    chip: "Can unlock up to 25% off",
    node: { left: "9.91%", top: "80.35%" },
    copy: { left: "6.47%", top: "85%" },
  },
  {
    n: "2",
    label: "Step 02",
    title: "Parent call",
    note: "We go through the results together and agree on a plan.",
    node: { left: "31.03%", top: "70.7%" },
    copy: { left: "27.59%", top: "75.35%" },
  },
  {
    n: "3",
    label: "Step 03",
    title: "Free demo class",
    note: "Sit in on a real live class before you enroll.",
    node: { left: "53.02%", top: "58.02%" },
    copy: { left: "49.57%", top: "62.67%" },
  },
  {
    n: "4",
    label: "Step 04",
    title: "Live classes",
    note: "Concepts first, then a worksheet after every class.",
    node: { left: "74.57%", top: "41.86%" },
    copy: { left: "71.12%", top: "46.51%" },
  },
  {
    n: "5",
    label: "Step 05 · The goal",
    title: "The next 5",
    goal: true,
    node: { left: "95.26%", top: "21.98%" },
    copy: { right: "calc(4.74% + 68px)", top: "17%" },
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
      <line
        x1="20"
        y1="610"
        x2="1150"
        y2="610"
        stroke="#3a3c43"
        strokeWidth="1.2"
      />
      <line
        x1="20"
        y1="20"
        x2="20"
        y2="610"
        stroke="#3a3c43"
        strokeWidth="1.2"
      />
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
  const diagnosticHref = hasCommonTest ? "/diagnostic/common" : "/#courses";

  const years = outcomeStats.find((fact) =>
    fact.label.toLowerCase().includes("experience"),
  );

  return (
    <>
      <section className="me-how" aria-labelledby="how-title">
        <div className="site-container">
          <div className="journey" id="how-it-works">
            <div className="journey-head">
              <div>
                <p className="journey-kicker">How it works</p>
                <h2 id="how-title">
                  <span className="journey-line">
                    Five steps from first test
                  </span>
                  <span className="journey-line">
                    to <em>a 5 on exam day.</em>
                  </span>
                </h2>
              </div>
              <p>
                Every family sees the plan before committing to anything. The
                first three steps are free.
              </p>
            </div>

            <div className="journey-plot">
              <Curve />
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
                    {step.goal ? (
                      <span
                        className="journey-node journey-node--end"
                        style={step.node}
                        aria-hidden="true"
                      >
                        {step.n}
                      </span>
                    ) : (
                      <Link
                        href={diagnosticHref}
                        className="journey-node"
                        style={step.node}
                        aria-label={`Step ${step.n}, Scholarship Test`}
                      >
                        {step.n}
                      </Link>
                    )}
                    <div className="journey-copy" style={step.copy}>
                      <p className="journey-label">{step.label}</p>
                      {step.goal ? (
                        <h3>
                          The next 5: <JourneyName />
                        </h3>
                      ) : (
                        <h3>{step.title}</h3>
                      )}
                      {"note" in step ? <p>{step.note}</p> : null}
                      {"chip" in step ? (
                        <span className="journey-chip">{step.chip}</span>
                      ) : null}
                      {step.goal ? (
                        <p className="journey-join">
                          Join the <em>5 Club</em>
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="journey-foot">
              <p>
                Steps <strong>1–3 are free</strong>. Enroll only when
                you&apos;re sure.
              </p>
              <Link className="journey-cta" href={diagnosticHref}>
                Start step 1: Scholarship Test
              </Link>
            </div>
          </div>
        </div>
      </section>
      <div className="me-divline" />
      <section id="about-us" className="me-about" aria-labelledby="about-title">
        <div className="me-about-hero">
          <div>
            <p className="me-eyebrow">
              <span className="me-eyebrow-tag">About us</span>
              The team behind MathEncode
            </p>
            <h2 id="about-title">
              About <em>MathEncode.</em>
            </h2>
            <p className="me-lede">
              We&apos;re a small team of math teachers who believe a strong
              score comes from <b>real understanding</b>. We teach live, in
              small groups, and plan every student&apos;s path from the
              Scholarship Test to exam day.
            </p>
            <div className="me-ctas">
              <Link
                href={diagnosticHref}
                className="public-button public-button--orange"
              >
                Take the Scholarship Test
              </Link>
              <Link
                href="/#join"
                className="public-button public-button--outline"
              >
                Meet us on a free demo class
              </Link>
            </div>
          </div>
          <div className="me-founder">
            <div className="me-founder-photo">
              <div>
                <CameraMark />
                <br />
                Founder photo
                <small>teaching at the board works best</small>
              </div>
            </div>
            <div className="me-founder-card">
              <div className="me-founder-name">Chirag</div>
              <div className="me-founder-role">
                Founder &amp; Lead Math Teacher
              </div>
              <div className="me-founder-sign">— Founder</div>
            </div>
            <div className="me-founder-chip">
              <b>∫</b>
              <span>Teaching for {years?.value ?? "6 years"}</span>
            </div>
          </div>
        </div>
        <div className="me-story">
          <div>
            <p className="me-kicker">From the founder</p>
            <h2>
              Why I started <em>MathEncode.</em>
            </h2>
          </div>
          <div className="me-story-copy">
            <p>
              Over {years?.value ?? "six years"} of teaching, I kept meeting the
              same student: bright, hardworking, and stuck. Not because math was
              too hard, but because they had learned steps without ever learning
              why those steps work.
            </p>
            <p>
              MathEncode started as a way to fix that. We teach the idea first,
              then practice it until it holds up under exam pressure, in the
              exact style of the AP and SAT. Every student starts with a
              diagnostic, so we never waste their time on what they already
              know.
            </p>
            <p>
              Today we teach students across the US and around the world, live
              and in small groups, with one goal: walking into the exam room
              confident.
            </p>
          </div>
        </div>
        <dl className="me-stats">
          {outcomeStats.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.value}</dt>
              <dd>{fact.label}</dd>
            </div>
          ))}
        </dl>
        <div className="me-team">
          <ul>
            <li>
              <div className="me-team-photo is-founder" aria-hidden="true" />
              <b>Chirag</b>
              <span>Founder</span>
            </li>
            {["one", "two", "three"].map((slot) => (
              <li key={slot}>
                <div className="me-team-photo" aria-hidden="true" />
                <b>Tutor Name</b>
                <span>Math Teacher</span>
              </li>
            ))}
          </ul>
          <h2>
            The people who <em>teach you.</em>
          </h2>
        </div>
        <div className="me-encode">
          <div className="me-encode-copy">
            <p className="me-kicker me-kicker-light">Why &quot;Encode&quot;?</p>
            <h2>
              Math isn&apos;t memorised. <em>It&apos;s encoded.</em>
            </h2>
            <p>
              An idea becomes something that lasts: understood, practiced, then
              ready on exam day.
            </p>
          </div>
          <EncodeArt />
        </div>
        <div className="me-curricula">
          <span>We&apos;ve taught</span>
          <div>
            <b>AP Calculus</b>
            <b>Algebra 1 &amp; 2</b>
            <b>Math 3 Honors</b>
            <span>IB Math AA</span>
            <span>Cambridge IGCSE</span>
            <span>CBSE &amp; ICSE</span>
            <span>New Zealand curriculum</span>
          </div>
        </div>
      </section>
    </>
  );
}

function EncodeArt() {
  return (
    <div className="me-encode-art">
      <svg
        viewBox="0 0 640 300"
        fill="none"
        role="img"
        aria-label="Understand, then practice, then perform."
      >
        <defs>
          <radialGradient id="encode-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#ff7a50" stopOpacity="0.7" />
            <stop offset="1" stopColor="#e0532c" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="encode-line" x1="0" x2="1">
            <stop offset="0" stopColor="#6b6e76" />
            <stop offset="0.5" stopColor="#ffb397" />
            <stop offset="1" stopColor="#ff6a3d" />
          </linearGradient>
        </defs>
        <path
          id="encode-path"
          d="M100 120 C 160 30, 260 30, 320 120 S 480 210, 540 120"
          stroke="url(#encode-line)"
          strokeWidth="2.2"
          strokeDasharray="5 7"
        />
        <circle className="me-encode-motion" r="5" fill="#ffb397">
          <animate
            attributeName="opacity"
            from="0"
            to="1"
            dur="0.05s"
            fill="freeze"
            begin="0.05s"
          />
          <animateMotion dur="3.2s" repeatCount="indefinite">
            <mpath href="#encode-path" />
          </animateMotion>
        </circle>
        <g transform="translate(100 120)">
          <circle r="66" fill="#2a2c33" stroke="rgba(255,255,255,.14)" />
          <path
            d="M-40 -22 q14 -20 30 -4 t28 -6 q14 18 -4 28 t-30 18 q-20 -4 -14 -22"
            stroke="#6b6e76"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <text className="me-encode-note" x="-46" y="-30">
            ?
          </text>
          <text className="me-encode-note" x="36" y="-24" fontSize="13">
            x²
          </text>
          <text className="me-encode-note" x="30" y="42" fontSize="18">
            ?
          </text>
          <text className="me-encode-note" x="-48" y="44" fontSize="12">
            dy/dx
          </text>
          <text className="me-encode-mark" x="0" y="16" fontSize="44">
            ?
          </text>
        </g>
        <g transform="translate(320 120)">
          <circle r="66" fill="#2a2c33" stroke="rgba(255,179,151,.4)" />
          <g stroke="rgba(255,255,255,.07)">
            <path d="M-46 -30h92M-46 0h92M-46 30h92M-30 -46v92M0 -46v92M30 -46v92" />
          </g>
          <path
            d="M-46 32 C -20 32, -8 -30, 46 -32"
            stroke="#f3ede4"
            strokeWidth="2.6"
          />
          <path
            d="M-36 34 L 30 -36"
            stroke="#ff6a3d"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <circle
            cx="-3"
            cy="0"
            r="5.5"
            fill="#2a2c33"
            stroke="#ff6a3d"
            strokeWidth="2.5"
          />
          <text className="me-encode-note is-hot" x="10" y="44" fontSize="15">
            f′(x)
          </text>
        </g>
        <g transform="translate(540 120)">
          <circle r="96" fill="url(#encode-glow)">
            <animate
              attributeName="r"
              values="86;100;86"
              dur="3s"
              repeatCount="indefinite"
            />
          </circle>
          <circle r="66" fill="#e0532c" />
          <circle
            r="66"
            fill="none"
            stroke="#ffb397"
            strokeWidth="2"
            strokeDasharray="3 7"
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0"
              to="360"
              dur="16s"
              repeatCount="indefinite"
            />
          </circle>
          <text className="me-encode-mark" x="0" y="22" fontSize="64">
            5
          </text>
          <g fill="#ffb397">
            <path d="M66 -68 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3z" />
            <path d="M-74 -54 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" />
          </g>
        </g>
        <g className="me-encode-labels">
          <text x="100" y="230">
            Understand
          </text>
          <text x="320" y="230" fill="#f3ede4">
            Practice
          </text>
          <text x="540" y="230" fill="#ffb397">
            Perform
          </text>
        </g>
      </svg>
    </div>
  );
}

function CameraMark() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M4 8h3l2-2.5h6L17 8h3v11H4z" />
      <circle cx="12" cy="13" r="3.4" />
    </svg>
  );
}
