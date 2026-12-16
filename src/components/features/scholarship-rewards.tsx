import Link from "next/link";
import { formatDollars, type CoursePricing } from "~/lib/course-pricing";

export default function ScholarshipRewards({
  hasCommonTest = false,
  pricing = null,
}: {
  hasCommonTest?: boolean;
  pricing?: CoursePricing | null;
}) {
  const listPrice = pricing?.listPrice ?? 199;
  const foundingPrice = pricing?.foundingPrice ?? 159;
  const diagnosticHref = hasCommonTest ? "/diagnostic/common" : "/#courses";

  return (
    <section className="me-rewards" aria-labelledby="rewards-title" id="unlock">
      <div className="site-container">
        <div className="me-rewards-head">
          <div>
            <p className="me-rewards-kicker">Free Scholarship Test · Rewards</p>
            <h2 id="rewards-title">
              <span>Take the Scholarship Test.</span>
              <em>Unlock what you’ve earned.</em>
            </h2>
          </div>
        </div>

        <div className="me-rewards-grid">
          <article className="me-reward-card me-reward-card--finish">
            <p className="me-reward-tag">Everyone who finishes</p>
            <span className="me-reward-icon" aria-hidden="true">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <rect x="4" y="11" width="16" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 7.5-2" />
              </svg>
            </span>
            <h3>
              Free parent session
              <br />+ free demo class
            </h3>
            <p className="me-reward-copy">
              Go through the results with us, then sit in on a real live class.
            </p>
            <span className="me-reward-pill">Unlocked on completion</span>
          </article>

          <article className="me-reward-card me-reward-card--ten">
            <p className="me-reward-tag">Score 75–84%</p>
            <p className="me-reward-pct">
              10<span>%</span>
            </p>
            <h3>Scholarship</h3>
            <p className="me-reward-copy">
              Off the full AP Calculus AB course fee (Jan–May). Your exact price
              is shared in the parent session.
            </p>
            <span className="me-reward-pill">+ free session &amp; demo</span>
          </article>

          <article className="me-reward-card me-reward-card--merit">
            <span className="me-reward-ribbon">Top reward</span>
            <p className="me-reward-tag">Score 85% or more</p>
            <p className="me-reward-pct">
              25<span>%</span>
            </p>
            <h3>Merit scholarship</h3>
            <p className="me-reward-copy">
              Off the full AP Calculus AB course fee (Jan–May). Your exact price
              is shared in the parent session.
            </p>
            <span className="me-reward-pill">+ free session &amp; demo</span>
          </article>

          <article className="me-reward-card me-reward-card--founding">
            <p className="me-reward-tag">Founding Cohort · Jan 2027</p>
            <h3>Founding pricing</h3>
            <p className="me-reward-copy">
              The founding price for this course.
            </p>
            <p className="me-reward-price">
              <s>{formatDollars(listPrice)}</s>{" "}
              <b>{formatDollars(foundingPrice)}</b>/month
            </p>
            <span className="me-reward-pill">Stacks with your scholarship</span>
          </article>
        </div>

        <div className="me-rewards-foot">
          <p>
            Scholarships apply to the full course fee and are based on your
            Scholarship Test score.{" "}
            <Link href="/terms#scholar">See full terms</Link>
          </p>
          <Link
            className="public-button public-button--orange"
            href={diagnosticHref}
          >
            Take the Scholarship Test
          </Link>
        </div>
      </div>
    </section>
  );
}
