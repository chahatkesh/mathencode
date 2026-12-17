import { ArrowRight, GraduationCap } from "lucide-react";
import Link from "next/link";
import HeroScores from "~/components/features/hero-scores";

export default function Hero() {
  return (
    <section id="hero" className="me-hero-wrap" aria-labelledby="hero-title">
      <div className="me-grid-bg" aria-hidden="true" />
      <div className="me-hero">
        <div className="me-hero-copy">
          <Link href="#courses" className="me-eyebrow">
            <span className="me-eyebrow-tag">Live online</span>
            AP &amp; SAT Math
          </Link>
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
          <div className="me-hero-actions">
            <span className="me-ticket-wrap">
              <Link href="/diagnostic/common" className="me-ticket">
                <span className="me-ticket-icon" aria-hidden="true">
                  <GraduationCap strokeWidth={2} />
                </span>
                <span className="me-ticket-copy">
                  <strong>Score 85%+ on the Scholarship Test</strong>
                  <small>
                    Unlock a <em>25% merit scholarship</em>
                  </small>
                </span>
                <span className="me-ticket-go" aria-hidden="true">
                  <ArrowRight strokeWidth={2.4} />
                </span>
              </Link>
              <svg className="me-ticket-edge" aria-hidden="true">
                <circle className="me-ticket-notch me-ticket-notch-top" />
                <circle className="me-ticket-notch me-ticket-notch-bot" />
              </svg>
            </span>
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
