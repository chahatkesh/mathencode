import Link from "next/link";
import { CourseArt } from "~/components/features/course-art";
import { BookDemoButton } from "~/components/layout/book-demo-button";
import { outcomeStats } from "~/data/public-facts";
import { courseBlurb } from "~/lib/course-copy";
import { formatCourseDate } from "~/lib/course-format";
import { formatDollars, pricingSummary } from "~/lib/course-pricing";
import type { MarketingCourse } from "~/types";
import "~/styles/scholarship.css";

function monthLabel(start: string | null, offset: number) {
  const iso = start?.slice(0, 10);
  if (!iso) return String(offset + 1).padStart(2, "0");
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return String(offset + 1).padStart(2, "0");
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1 + offset, 1)));
}

function topicGroups(topics: string[]) {
  if (topics.length === 0) return [];
  const columns = Math.min(5, topics.length);
  const size = Math.ceil(topics.length / columns);
  const groups: string[][] = [];
  for (let index = 0; index < topics.length; index += size) {
    groups.push(topics.slice(index, index + size));
  }
  return groups;
}

function CourseFaq({ course }: { course: MarketingCourse }) {
  const instalments = course.pricing?.instalments ?? 4;
  const noun = instalments === 1 ? "instalment" : "instalments";
  const items = [
    {
      q: "How does payment work?",
      a: course.pricing
        ? `One course fee, paid in ${instalments} monthly ${noun}. ${pricingSummary(course.pricing)} Your exact price, with any scholarship, is shared in the free parent session.`
        : "Your exact price is shared in the free parent session.",
    },
    {
      q: "What time are classes?",
      a: "Class times are built around US after-school hours. Tell us your time zone when you register, and the batch is set to fit.",
    },
    {
      q: "How big is each group?",
      a:
        course.batchSize <= 1
          ? "This class is one student with the teacher."
          : `Each group is kept to ${course.batchSize} students.`,
    },
    {
      q: "Can we try a class first?",
      a: "Yes. The free parent session includes a demo class before you enroll.",
    },
    {
      q: "Does the scholarship stack with founding pricing?",
      a: "Yes. A Scholarship Test score can come off the founding price. We confirm the combined price in the parent session.",
    },
  ];

  return (
    <div className="cd-faq">
      {items.map((item, index) => (
        <details key={item.q} open={index === 0}>
          <summary>{item.q}</summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  );
}

const CourseDetail = ({
  course,
  scholarshipHref = "/diagnostic/common",
}: {
  course: MarketingCourse;
  scholarshipHref?: string;
}) => {
  const ownTest = course.hasDiagnosticTest
    ? `/diagnostic/${course.slug || course.publicId}`
    : null;
  const testHref = ownTest ?? scholarshipHref;
  const testLabel = ownTest
    ? "Take the diagnostic test"
    : "Take the Scholarship Test";
  const saveLabel = ownTest
    ? "See where you stand on the diagnostic test →"
    : "Save up to 25% with the Scholarship Test →";
  const start = formatCourseDate(course.startDate);
  const groups = topicGroups(course.topics);
  const chips = (course.pricing?.included ?? []).slice(0, 3);

  return (
    <div className="cd-page">
      <div className="site-container">
        <section className="cd-hero" aria-labelledby="course-title">
          <div>
            <p className="sk-kick">
              Live online
              {start ? ` · ${start}` : ""}
            </p>
            <h1 id="course-title">
              {course.title.includes(" ") ? (
                <>
                  {course.title.slice(0, course.title.lastIndexOf(" "))}{" "}
                  <em>
                    {course.title.slice(course.title.lastIndexOf(" ") + 1)}.
                  </em>
                </>
              ) : (
                <em>{course.title}</em>
              )}
            </h1>
            {courseBlurb(course) ? (
              <p className="cd-lede">{courseBlurb(course)}</p>
            ) : null}
            {course.pricing && course.pricing.badges.length > 0 ? (
              <ul className="cd-tags">
                {course.pricing.badges.map((badge, index) => (
                  <li
                    key={badge}
                    className={index === 0 ? "is-dark" : undefined}
                  >
                    {index === 0 ? `★ ${badge}` : badge}
                  </li>
                ))}
              </ul>
            ) : null}
            {course.pricing ? (
              <div className="cd-price">
                <div>
                  <small>Starting at</small>
                  <s>{formatDollars(course.pricing.listPrice)}</s>
                </div>
                <b>{formatDollars(course.pricing.foundingPrice)}</b>
                <span>
                  /month
                  {course.pricing.priceNote
                    ? ` · ${course.pricing.priceNote}`
                    : ""}
                </span>
              </div>
            ) : null}
            <Link className="cd-save" href={testHref}>
              {saveLabel}
            </Link>
            <div className="cd-ctas">
              <Link
                href={testHref}
                className="public-button public-button--orange"
              >
                {testLabel} <span aria-hidden="true">→</span>
              </Link>
              <BookDemoButton className="public-button public-button--outline">
                Book a free parent call
              </BookDemoButton>
            </div>
          </div>
          <div className="cd-art">
            <CourseArt course={course} />
            {course.enrolling ? (
              <span className="cd-live">Enrolling now</span>
            ) : null}
            {chips.map((chip, index) => (
              <div
                key={chip}
                className={
                  index === 0
                    ? "cd-chip cd-chip-a"
                    : index === 1
                      ? "cd-chip cd-chip-b"
                      : "cd-chip cd-chip-c"
                }
              >
                <div>
                  <b>{chip}</b>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="cd-zone">
          <div>
            <b>Class times built around your time zone.</b>
            <span>
              Tell us your preferred time when you register. Each batch is set
              to fit US after-school hours.
            </span>
          </div>
          <div className="cd-zone-pills">
            {(course.pricing?.included ?? []).slice(0, 3).map((item) => (
              <span key={item}>{item}</span>
            ))}
            {course.batchSize > 1 ? (
              <span>{course.batchSize} students per group</span>
            ) : null}
          </div>
        </div>

        {groups.length > 0 ? (
          <>
            <div className="cd-head">
              <h2>
                {start
                  ? `${monthLabel(course.startDate, 0)} onward.`
                  : "What this course covers."}
              </h2>
              <p>
                {groups.length === 1
                  ? "The topics taught in this class."
                  : `${course.topics.length} topics, in the order the class teaches them.`}
              </p>
            </div>
            <div className="cd-road">
              {groups.map((group, index) => (
                <article key={group.join("|")} className="cd-month">
                  <b>{monthLabel(course.startDate, index)}</b>
                  <small>
                    {group.length === 1 ? "Topic" : `${group.length} topics`}
                  </small>
                  <ul>
                    {group.map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </>
        ) : null}

        <div className="cd-split">
          <div className="cd-teacher">
            <div className="cd-photo">Teacher photo</div>
            <div>
              <p className="sk-kick">Your teacher</p>
              <h3>Chirag</h3>
              <p className="cd-role">Founder &amp; Lead Math Teacher</p>
              <div className="cd-stats">
                {outcomeStats.map((stat) => (
                  <div key={stat.label}>
                    <b>{stat.value}</b>
                    <span>{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {course.pricing && course.pricing.included.length > 0 ? (
            <ul className="cd-include">
              {course.pricing.included.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <div className="cd-teacher">
              <div>
                <p className="sk-kick">Format</p>
                <h3>
                  {course.batchSize <= 1
                    ? "One student"
                    : `${course.batchSize} students`}
                </h3>
                <p className="cd-role">
                  {start ? `Starts ${start}` : "Start date to be announced"}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="cd-head">
          <h2>
            Questions <em>parents ask.</em>
          </h2>
        </div>
        <CourseFaq course={course} />

        <section className="cd-final">
          <div>
            <h2>
              {ownTest ? (
                <>
                  Start with the
                  <br />
                  <em>diagnostic test.</em>
                </>
              ) : (
                <>
                  Start with the free
                  <br />
                  <em>Scholarship Test.</em>
                </>
              )}
            </h2>
            <p>
              {ownTest
                ? `A timed check for ${course.title}, then a parent call.`
                : "Score 85% or higher and unlock 25% off."}
            </p>
          </div>
          <Link href={testHref} className="public-button public-button--orange">
            {testLabel} <span aria-hidden="true">→</span>
          </Link>
        </section>
      </div>
    </div>
  );
};

export default CourseDetail;
