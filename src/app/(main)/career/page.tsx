import { Clock3, Globe2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CareerTeachArt } from "~/components/features/career-art";
import JsonLd from "~/components/seo/json-ld";
import { jobs } from "~/data/jobs";
import { careerGraph, careerMetadata } from "~/lib/seo";
import "~/styles/public-careers.css";

export const metadata: Metadata = careerMetadata;

export default function CareerPage() {
  const countLabel =
    jobs.length === 1 ? "1 open role" : `${jobs.length} open roles`;

  return (
    <div className="careers-page">
      <JsonLd data={careerGraph(jobs)} />
      <section className="site-container careers-hero">
        <div className="careers-hero-copy">
          <p className="me-eyebrow">
            <span className="me-eyebrow-tag">Careers</span>
            Teach with MathEncode
          </p>
          <h1 className="public-display">
            Teach AP Math
            <br />
            <em>with us.</em>
          </h1>
          <p className="public-lead careers-intro">
            Live classes in small cohorts, from algebra through AP Calculus.
            Open a role to read the work and apply.
          </p>
          <a href="#open-roles" className="public-button public-button--orange">
            Explore open roles
          </a>
        </div>
        <div className="careers-photo-scene">
          <div className="careers-photo-frame">
            <CareerTeachArt />
            <span className="me-live">Live cohort</span>
          </div>
        </div>
      </section>

      <section id="open-roles" className="public-section careers-openings">
        <div className="site-container">
          <div className="careers-section-heading">
            <div>
              <p className="public-eyebrow">Now hiring</p>
              <h2 className="public-title">
                Open <em>roles.</em>
              </h2>
            </div>
            <p className="careers-count">{countLabel}</p>
          </div>
          {jobs.length ? (
            <ul className="careers-role-list">
              {jobs.map((job) => (
                <li key={job.slug}>
                  <Link
                    href={`/career/${job.slug}`}
                    className="careers-role-card"
                  >
                    <div className="careers-role-copy">
                      <p className="careers-card-eyebrow">
                        Teaching · MathEncode
                      </p>
                      <h3>{job.title}</h3>
                      <p className="careers-role-summary">{job.summary}</p>
                      <ul
                        className="careers-role-tags"
                        aria-label="Role details"
                      >
                        <li>
                          <Globe2 size={16} aria-hidden="true" /> {job.where}
                        </li>
                        <li>
                          <Clock3 size={16} aria-hidden="true" /> {job.hours}
                        </li>
                      </ul>
                    </div>
                    <span className="careers-role-cta">View role</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="public-empty-state">
              <h3>No open roles right now</h3>
              <p>Check back here for future opportunities to teach with us.</p>
            </div>
          )}
          <p className="careers-closing-note">
            Live classes, in small cohorts, for AP mathematics.
          </p>
        </div>
      </section>
    </div>
  );
}
