import Image from "next/image";
import Link from "next/link";
import HeroScores from "~/components/features/hero-scores";

const facts = [
  ["Live", "Online classes"],
  ["Small", "Learning cohorts"],
  ["Free", "Diagnostic to start"],
  ["Practice", "AP-style questions"],
];

export default function Hero({ hasCommonTest }: { hasCommonTest: boolean }) {
  const diagnosticHref = hasCommonTest
    ? "/diagnostic/common"
    : "/courses#diagnostic";

  return (
    <section id="hero" className="home-hero" aria-labelledby="hero-title">
      <div className="site-container">
        <div className="hero-layout">
          <div className="hero-copy">
            <span className="public-pill">Live online math classes</span>
            <h1 id="hero-title">
              Prepare for AP/SAT Exams
              <br /> <span className="scribble">with a clear plan.</span>
            </h1>
            <p className="public-lead">
              A live class that teaches the ideas first, then practices them the
              way the AP, SAT exam asks.{" "}
              {hasCommonTest
                ? "Take a free diagnostic, or explore the courses."
                : "Explore the courses to see what is open."}
            </p>
            <div className="hero-actions">
              <Link
                href="/courses"
                className="public-button public-button--orange"
              >
                Explore courses
              </Link>
              <Link
                href={diagnosticHref}
                className="public-button public-button--outline"
              >
                Take the free diagnostic
              </Link>
            </div>
          </div>

          <div className="hero-art">
            <Image
              className="hero-illustration"
              src="/assets/learning/tangent-study.svg"
              width={560}
              height={420}
              alt="A spiral notebook with a parabola and its orange tangent line, a pencil, and a set square."
              loading="eager"
              unoptimized
            />
            <HeroScores />
          </div>
        </div>
        <dl className="hero-facts">
          {facts.map(([value, label]) => (
            <div key={label}>
              <dt>{value}</dt>
              <dd>{label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
