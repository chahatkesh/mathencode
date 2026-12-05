import Link from "next/link";
import HeroScores from "~/components/features/hero-scores";
import { outcomeStats } from "~/data/public-facts";

export default function Hero({ hasCommonTest }: { hasCommonTest: boolean }) {
  const diagnosticHref = hasCommonTest
    ? "/diagnostic/common"
    : "/courses#diagnostic";

  return (
    <section id="hero" className="home-hero" aria-labelledby="hero-title">
      <div className="site-container">
        <div className="hero-layout">
          <div className="hero-copy">
            <p className="hero-pill">
              <span className="hero-pill-tag">Live online</span>
              <span className="hero-pill-label">AP & SAT Math</span>
            </p>
            <h1 id="hero-title">
              The complete path
              <br />
              <span className="scribble scribble--plain">
                to a top score in
              </span>
              <br />
              <span className="scribble">APs and SATs.</span>
            </h1>
            <p className="public-lead">
              Small live classes that build real understanding, then practice it
              the way the exam asks.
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
            <HeroScores />
          </div>
        </div>
        <dl className="hero-facts">
          {outcomeStats.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.value}</dt>
              <dd>{fact.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
