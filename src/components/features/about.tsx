// In numbers art, kept with the commented section below:
// CoursesArt, RateArt, ScoresArt, StudentsArt, YearsArt
// import { outcomeStats } from "~/data/public-facts";

function LevelMark() {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect
        x="16"
        y="10"
        width="32"
        height="44"
        rx="8"
        fill="#fffdf8"
        stroke="#263238"
        strokeWidth="2.5"
      />
      <rect x="24" y="22" width="18" height="4.5" rx="2.25" fill="#ff6700" />
      <rect
        x="24"
        y="32"
        width="14"
        height="4.5"
        rx="2.25"
        fill="#263238"
        fillOpacity="0.28"
      />
      <rect
        x="24"
        y="42"
        width="9"
        height="4.5"
        rx="2.25"
        fill="#263238"
        fillOpacity="0.16"
      />
    </svg>
  );
}

function CourseMark() {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect
        x="12"
        y="16"
        width="30"
        height="36"
        rx="8"
        fill="#fffdf8"
        stroke="#263238"
        strokeWidth="2.5"
      />
      <circle cx="44" cy="40" r="12" fill="#ff6700" />
      <path
        d="M38.5 40.2 42.2 44l7.2-8"
        stroke="#211c18"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ClassMark() {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="18" cy="26" r="6" fill="#263238" fillOpacity="0.35" />
      <rect
        x="10"
        y="34"
        width="16"
        height="16"
        rx="8"
        fill="#263238"
        fillOpacity="0.35"
      />
      <circle cx="46" cy="26" r="6" fill="#263238" fillOpacity="0.35" />
      <rect
        x="38"
        y="34"
        width="16"
        height="16"
        rx="8"
        fill="#263238"
        fillOpacity="0.35"
      />
      <circle cx="32" cy="22" r="8" fill="#ff6700" />
      <rect x="21" y="32" width="22" height="20" rx="11" fill="#ff6700" />
    </svg>
  );
}

function PracticeMark() {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect
        x="14"
        y="14"
        width="36"
        height="10"
        rx="5"
        fill="#263238"
        fillOpacity="0.22"
      />
      <rect x="14" y="28" width="36" height="10" rx="5" fill="#ff6700" />
      <rect
        x="14"
        y="42"
        width="36"
        height="10"
        rx="5"
        fill="#263238"
        fillOpacity="0.22"
      />
    </svg>
  );
}

function ExamMark() {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M16 14h22l12 12v26a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6Z"
        fill="#fffdf8"
        stroke="#263238"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M38 14v12h12"
        stroke="#263238"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="28" cy="40" r="7" fill="#ff6700" />
    </svg>
  );
}

const widePath =
  "M 14 32 C 23 32 23 68 32 68 C 41 68 41 32 50 32 C 59 32 59 68 68 68 C 77 68 77 32 86 32";
const narrowPath =
  "M 24 12 C 24 20 76 23 76 31 C 76 39 24 42 24 50 C 24 58 76 61 76 69 C 76 77 24 80 24 88";

const steps = [
  {
    key: "level",
    title: "Free diagnostic",
    note: "See the level.",
    tone: "sky",
    side: "above",
    icon: LevelMark,
  },
  {
    key: "course",
    title: "The right course",
    note: "A class that fits.",
    tone: "lime",
    side: "below",
    icon: CourseMark,
  },
  {
    key: "class",
    title: "Live class",
    note: "With a teacher.",
    tone: "pink",
    side: "above",
    icon: ClassMark,
  },
  {
    key: "practice",
    title: "Exam practice",
    note: "Like the real test.",
    tone: "peach",
    side: "below",
    icon: PracticeMark,
  },
  {
    key: "exam",
    title: "The Exam",
    note: "Sit the AP/SAT.",
    tone: "cream",
    side: "above",
    icon: ExamMark,
  },
];

function RouteLine({ d, className }: { d: string; className: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path className="route-road" d={d} />
      <path className="route-trace" d={d} />
    </svg>
  );
}

// function statKey(label: string) {
//   if (label === "Students taught") return "students";
//   if (label === "Teaching experience") return "years";
//   if (label === "Qualifying AP scores") return "scores";
//   if (label === "AP success rate") return "rate";
//   return "courses";
// }
//
// function StatArt({ statKey: key, value }: { statKey: string; value: string }) {
//   if (key === "students") return <StudentsArt />;
//   if (key === "years") return <YearsArt value={value} />;
//   if (key === "scores") return <ScoresArt />;
//   if (key === "rate") return <RateArt value={value} />;
//   return <CoursesArt />;
// }

export default function About({
  courseCount: _courseCount,
}: {
  courseCount: number;
}) {
  // const facts = [
  //   ...outcomeStats,
  //   ...(courseCount > 0
  //     ? [
  //         {
  //           value: String(courseCount),
  //           label: courseCount === 1 ? "Course open now" : "Courses open now",
  //         },
  //       ]
  //     : []),
  // ];

  return (
    <section id="about-us" className="public-section">
      <div className="site-container">
        <h2 className="about-statement">
          About <span className="scribble">MathEncode.</span>
        </h2>
        <p className="public-lead about-intro">
          From the first check to exam day.
        </p>

        <div id="how-it-works" className="about-path">
          <div className="route">
            <RouteLine d={widePath} className="route-line route-line--wide" />
            <RouteLine
              d={narrowPath}
              className="route-line route-line--narrow"
            />
            <ol aria-label="How a student goes from a diagnostic to the AP or SAT exam">
              {steps.map((step, index) => (
                <li
                  key={step.key}
                  className={`route-stop route-stop--${step.side} route-stop--${step.key}`}
                >
                  <span className="route-node" aria-hidden="true">
                    {index + 1}
                  </span>
                  <div className="route-card">
                    <span className={`route-mark route-mark--${step.tone}`}>
                      <step.icon />
                    </span>
                    <span className="route-copy">
                      <p className="route-title">{step.title}</p>
                      <p className="route-note">{step.note}</p>
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* In numbers.
        <div className="about-trust" aria-labelledby="about-trust-title">
          <h3 id="about-trust-title" className="how-title">
            In numbers.
          </h3>
          <dl className={`stat-grid stat-grid--${facts.length}`}>
            {facts.map((fact) => {
              const key = statKey(fact.label);
              return (
                <div key={fact.label} className={`stat-card stat-card--${key}`}>
                  <div className="stat-art">
                    <StatArt statKey={key} value={fact.value} />
                  </div>
                  <div className="stat-copy">
                    <dt>{fact.value}</dt>
                    <dd>{fact.label}</dd>
                  </div>
                </div>
              );
            })}
          </dl>
        </div>
        */}
      </div>
    </section>
  );
}
