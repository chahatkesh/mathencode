import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CareerStudyArt } from "~/components/features/career-art";
import JobApplicationForm from "~/components/features/job-application-form";
import JsonLd from "~/components/seo/json-ld";
import { getJob, jobs } from "~/data/jobs";
import { jobGraph, jobMetadata, missingMetadata } from "~/lib/seo";
import "~/styles/public-careers.css";

type JobPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return jobs.map((job) => ({ slug: job.slug }));
}

export async function generateMetadata({
  params,
}: JobPageProps): Promise<Metadata> {
  const { slug } = await params;
  const job = getJob(slug);
  if (!job) {
    return missingMetadata(
      "Role",
      "This MathEncode role is not open.",
      `/career/${slug}`,
    );
  }
  return jobMetadata(job);
}

export default async function JobPage({ params }: JobPageProps) {
  const { slug } = await params;
  const job = getJob(slug);
  if (!job) notFound();

  const facts = [
    ["Role", job.title],
    ["Cohort", job.students],
    ["Where", job.where],
    ["Hours", job.hours],
  ];

  return (
    <div className="careers-page">
      <JsonLd data={jobGraph(job)} />
      <section className="site-container career-detail-hero">
        <Link href="/career" className="careers-back-link">
          All roles
        </Link>
        <div className="career-detail-intro">
          <div>
            <p className="me-eyebrow">
              <span className="me-eyebrow-tag">Careers</span>
              Teach with MathEncode
            </p>
            <h1 className="public-display">
              {job.title.includes(" ") ? (
                <>
                  {job.title.slice(0, job.title.lastIndexOf(" "))}{" "}
                  <em>{job.title.slice(job.title.lastIndexOf(" ") + 1)}.</em>
                </>
              ) : (
                <em>{job.title}</em>
              )}
            </h1>
            <p className="public-lead">{job.description}</p>
            <a href="#apply" className="public-button public-button--orange">
              Apply for this role
            </a>
          </div>
          <div className="career-detail-photo">
            <CareerStudyArt />
            <span className="me-live">Live online</span>
          </div>
        </div>
        <dl className="career-facts">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="public-section career-work-section">
        <div className="site-container career-work-grid">
          <div>
            <p className="public-eyebrow">The role</p>
            <h2 className="public-title">
              The <em>work.</em>
            </h2>
            <p className="career-section-intro">
              You teach a small live cohort until students can use the
              mathematics.
            </p>
            <ol className="career-work-list">
              {job.work.map((item, index) => (
                <li key={item.title}>
                  <span className="career-work-number" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="career-offer-panel">
            <p className="public-eyebrow">The setup</p>
            <h2 className="public-title">
              What you <em>get.</em>
            </h2>
            <p className="career-section-intro">
              Pay, hours, and how the teaching is set up.
            </p>
            <ul className="career-offer-list">
              {job.offer.map((item) => (
                <li key={item.title}>
                  <span className="career-offer-check" aria-hidden="true">
                    <Check size={16} />
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="apply" className="public-section career-application-section">
        <div className="site-container career-application-grid">
          <div className="career-application-intro">
            <span className="career-application-spark" aria-hidden="true">
              ✳
            </span>
            <p className="public-eyebrow">Apply for this role</p>
            <h2 className="public-title">Apply</h2>
            <p className="public-lead">
              Tell us the mathematics you teach and how you teach it. This
              application is for {job.title}.
            </p>
            <p className="career-application-note">
              Your subjects.
              <br />
              How you teach them.
            </p>
          </div>
          <div className="career-form-panel">
            <JobApplicationForm role={job.title} />
          </div>
        </div>
      </section>
    </div>
  );
}
