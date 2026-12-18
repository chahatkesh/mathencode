import Image from "next/image";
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
          <stop offset="0" stopColor="#ff6700" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ff6700" stopOpacity="0" />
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
            </div>
          </div>
          <div className="me-founder">
            <div className="me-founder-photo">
              <Image
                src="/chirag.jpg"
                alt="Chirag, founder and lead math teacher at MathEncode"
                fill
                sizes="(max-width: 720px) 100vw, 340px"
              />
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
              <div className="me-team-photo is-founder">
                <Image src="/chirag.jpg" alt="" fill sizes="160px" />
              </div>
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
        viewBox="28 -18 724 314"
        fill="none"
        role="img"
        aria-label="Understand, then practice, then perform."
      >
        <defs>
          <radialGradient id="encode-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#ff8a45" stopOpacity="0.72" />
            <stop offset="0.38" stopColor="#ff6700" stopOpacity="0.32" />
            <stop offset="0.7" stopColor="#ff6700" stopOpacity="0.08" />
            <stop offset="1" stopColor="#ff6700" stopOpacity="0" />
          </radialGradient>
          <clipPath id="encode-plot">
            <circle r="56" />
          </clipPath>
        </defs>
        <path
          d="M172.8 80.4 Q263 18 317.2 80.4"
          stroke="#f0b8a0"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray="6 8"
        />
        <path
          d="M409 169.1 Q463.5 208 517.9 165.7"
          stroke="#f0b8a0"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray="6 8"
        />
        <path
          id="encode-path"
          d="M172.8 80.4 Q263 18 317.2 80.4 Q360 128 409 169.1 Q463.5 208 517.9 165.7"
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
          <animateMotion dur="4.8s" repeatCount="indefinite">
            <mpath href="#encode-path" />
          </animateMotion>
        </circle>
        <g transform="translate(130 128)">
          <circle r="64" fill="#2a2c33" stroke="rgba(255,255,255,0.16)" />
          <text className="me-encode-qmark" x="0" y="1">
            ?
          </text>
        </g>
        <g transform="translate(360 128)">
          <circle r="64" fill="#2a2c33" stroke="rgba(255,179,151,0.55)" />
          <g clipPath="url(#encode-plot)" stroke="rgba(255,255,255,0.08)">
            <path d="M-56 -36h112M-56 -18h112M-56 0h112M-56 18h112M-56 36h112M-36 -56v112M-18 -56v112M0 -56v112M18 -56v112M36 -56v112" />
          </g>
          <g clipPath="url(#encode-plot)">
            <path
              d="M-40 28 C-14 30 4 -6 24 -28 C34 -38 42 -34 44 -30"
              stroke="#f4efe8"
              strokeWidth="2.7"
              strokeLinecap="round"
            />
            <path
              d="M-38 38 C-12 40 6 4 26 -18"
              stroke="#ff6a3d"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="3.5 4.5"
            />
          </g>
          <circle
            cx="-0.9"
            cy="3.3"
            r="6.2"
            fill="#2a2c33"
            stroke="#ff6a3d"
            strokeWidth="2.6"
          />
          <text className="me-encode-note is-hot" x="8" y="46" fontSize="15">
            f′(x)
          </text>
        </g>
        <g transform="translate(600 122)">
          <circle r="132" fill="url(#encode-glow)">
            <animate
              attributeName="r"
              values="118;136;118"
              dur="3s"
              repeatCount="indefinite"
            />
          </circle>
          <circle r="84" fill="#ff6700" />
          <circle
            r="93"
            stroke="#ffc2a8"
            strokeWidth="2.1"
            strokeDasharray="5 7.5"
            strokeLinecap="round"
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0"
              to="360"
              dur="18s"
              repeatCount="indefinite"
            />
          </circle>
          <text className="me-encode-score" x="0" y="1">
            5
          </text>
          <path
            fill="#ffc7b0"
            transform="translate(-66 -94) scale(0.82)"
            d="M0 -11 L2.2 -2.2 L11 0 L2.2 2.2 L0 11 L-2.2 2.2 L-11 0 L-2.2 -2.2 Z"
          />
          <path
            fill="#ffe0d2"
            transform="translate(80 -86) scale(1.15)"
            d="M0 -11 L2.2 -2.2 L11 0 L2.2 2.2 L0 11 L-2.2 2.2 L-11 0 L-2.2 -2.2 Z"
          />
        </g>
        <g className="me-encode-labels">
          <text x="130" y="248">
            Understand
          </text>
          <text x="360" y="248">
            Practice
          </text>
          <text x="600" y="248">
            Perform
          </text>
        </g>
      </svg>
    </div>
  );
}
