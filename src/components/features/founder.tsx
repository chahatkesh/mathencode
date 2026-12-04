import {
  ClassScene,
  DiagnosticScene,
  MatchScene,
  PracticeScene,
  ScoreScene,
} from "~/components/features/about-art";
// In numbers art, kept with the commented section below:
// CoursesArt, RateArt, ScoresArt, StudentsArt, YearsArt
// import { outcomeStats } from "~/data/public-facts";

const steps = [
  {
    key: "find",
    index: "01",
    label: "Find",
    title: "Diagnostic",
    text: "A free assessment shows what the student already understands.",
    art: DiagnosticScene,
  },
  {
    key: "match",
    index: "02",
    label: "Match",
    title: "Course match",
    text: "The result points to a course at the right level.",
    art: MatchScene,
  },
  {
    key: "learn",
    index: "03",
    label: "Learn",
    title: "Live classes",
    text: "The matched course is taught live, in a small cohort with a teacher.",
    art: ClassScene,
  },
  {
    key: "practice",
    index: "04",
    label: "Practice",
    title: "AP-style practice",
    text: "Students apply the concepts to questions in exam form.",
    art: PracticeScene,
  },
  {
    key: "score",
    index: "05",
    label: "Score",
    title: "The AP exam",
    text: "Students sit the exam that course prepares them for.",
    art: ScoreScene,
  },
];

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

export default function Founder({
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
          Live small-group classes for AP/SAT mathematics.
        </p>

        <div id="how-it-works" className="about-path">
          <ol
            className="path-road"
            aria-label="How a student goes from a diagnostic to the AP exam"
          >
            {steps.map((step) => (
              <li key={step.key} className={`path-stop path-stop--${step.key}`}>
                <div className="path-stage" aria-hidden="true">
                  <step.art />
                </div>
                <div className="path-rail" aria-hidden="true">
                  <span className="path-node">{step.index}</span>
                </div>
                <div className="path-copy">
                  <p className="path-label">{step.label}</p>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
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
