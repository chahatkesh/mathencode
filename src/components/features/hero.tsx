import Link from "next/link";
import HeroScores from "~/components/features/hero-scores";

export default function Hero({ hasCommonTest }: { hasCommonTest: boolean }) {
  const diagnosticHref = hasCommonTest
    ? "/diagnostic/common"
    : "/courses#diagnostic";

  return (
    <section id="hero" className="me-hero-wrap" aria-labelledby="hero-title">
      <div className="me-grid-bg" aria-hidden="true" />
      <div className="me-hero">
        <div className="me-hero-copy">
          <p className="me-eyebrow">
            <span className="me-eyebrow-tag">Live online</span>
            AP &amp; SAT Math
          </p>
          <h1 id="hero-title">
            The complete path
            <br />
            to a top score
            <br />
            <em>in APs and SATs.</em>
          </h1>
          <p className="me-lede">
            Small live classes that build real understanding, then practice it
            the way the exam asks.
          </p>
          <div className="me-ctas">
            <Link
              href={diagnosticHref}
              className="public-button public-button--orange"
            >
              Take the Scholarship Test <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="#courses"
              className="public-button public-button--outline"
            >
              Explore courses
            </Link>
          </div>
          <div className="me-club">
            <span className="me-avs" aria-hidden="true">
              <i />
              <i />
              <i />
              <i className="me-avs-mark">5</i>
            </span>
            <span>
              <b>
                Join the <em>5 Club</em>
              </b>
              <small>Students who scored a 5 with us</small>
            </span>
          </div>
        </div>
        <HeroScores />
      </div>
    </section>
  );
}
