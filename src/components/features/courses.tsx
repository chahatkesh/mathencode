"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BookDemoButton } from "~/components/layout/book-demo-button";
import { courseBlurb } from "~/lib/course-copy";
import { formatCourseDate } from "~/lib/course-format";
import {
  formatDollars,
  pricingSummary,
  type CoursePricing,
} from "~/lib/course-pricing";
import type { MarketingCourse } from "~/types";
import { CourseArt } from "./course-art";

const filters = ["All courses", "AP", "SAT", "Algebra"] as const;

const Courses = ({
  courses,
  unavailable = false,
  hasCommonTest = false,
}: {
  courses: MarketingCourse[];
  unavailable?: boolean;
  hasCommonTest?: boolean;
}) => {
  const diagnosticHref = hasCommonTest
    ? "/diagnostic/common"
    : "/courses#diagnostic";

  return (
    <section
      id="courses"
      className="me-courses"
      aria-labelledby="courses-title"
    >
      <div className="me-grid-bg" aria-hidden="true" />
      <CourseBoard
        courses={courses}
        unavailable={unavailable}
        diagnosticHref={diagnosticHref}
        heading="h2"
        titleId="courses-title"
      />
      <CourseGuidance href={diagnosticHref} />
    </section>
  );
};

export function CourseBoard({
  courses,
  unavailable = false,
  diagnosticHref,
  heading = "h2",
  titleId = "courses-title",
  showPrivate = false,
}: {
  courses: MarketingCourse[];
  unavailable?: boolean;
  diagnosticHref: string;
  heading?: "h1" | "h2";
  titleId?: string;
  showPrivate?: boolean;
}) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All courses");
  const Title = heading;
  const visible = useMemo(
    () => filterCourses(courses, filter),
    [courses, filter],
  );
  const featured = visible.find((course) => course.enrolling) ?? null;
  const rest = featured
    ? visible.filter((course) => course.id !== featured.id)
    : visible;

  return (
    <>
      <div className="me-courses-head">
        <div>
          <Title id={titleId}>
            Explore <em>Courses.</em>
          </Title>
          <p>
            Live online AP &amp; SAT Math courses. We open one course at a time,
            so every cohort gets our full attention.
          </p>
        </div>
        <div className="me-tabs" role="tablist" aria-label="Course filters">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={filter === item}
              className={filter === item ? "is-on" : undefined}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      {unavailable ? (
        <p className="public-empty-state me-course-empty">
          Courses are temporarily unavailable. Please try again shortly.
        </p>
      ) : visible.length === 0 ? (
        <p className="public-empty-state me-course-empty">
          {courses.length === 0
            ? "New courses will be listed here soon."
            : "No courses in this group yet."}
        </p>
      ) : (
        <div
          className={
            featured ? "me-course-grid" : "me-course-grid me-course-grid--tiles"
          }
        >
          {featured ? (
            <FeaturedCourse course={featured} diagnosticHref={diagnosticHref} />
          ) : null}
          {rest.map((course, index) => (
            <CourseTile
              key={course.id}
              course={course}
              index={index + 1}
              diagnosticHref={diagnosticHref}
            />
          ))}
          {showPrivate ? <PrivatePlanCard /> : null}
        </div>
      )}
    </>
  );
}

function courseLabel(course: MarketingCourse) {
  return `${course.slug} ${course.title}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function filterCourses(
  courses: MarketingCourse[],
  filter: (typeof filters)[number],
) {
  if (filter === "All courses") return courses;
  return courses.filter((course) => {
    const label = courseLabel(course);
    if (filter === "AP") return /(^| )ap( |$)/.test(label);
    if (filter === "SAT") return /(^| )sat( |$)/.test(label);
    return label.includes(filter.toLowerCase());
  });
}

function courseHref(course: MarketingCourse) {
  return `/course/${course.slug || course.publicId}`;
}

function courseLevel(course: MarketingCourse) {
  const title = course.title.toLowerCase();
  if (title.includes("algebra")) return "Foundations";
  if (title.includes("sat")) return "SAT";
  if (title.includes("ap")) return "AP";
  return "Course";
}

function FeaturedCourse({
  course,
  diagnosticHref,
}: {
  course: MarketingCourse;
  diagnosticHref: string;
}) {
  const start = formatCourseDate(course.startDate);
  const href = courseHref(course);
  const topics = course.topics.slice(0, 4);

  return (
    <article className="me-feature">
      <div className="me-feature-art" aria-hidden="true">
        <CourseArt course={course} />
        <span className="me-live">Enrolling now</span>
      </div>
      <div className="me-feature-body">
        <p className="me-level">
          {courseLevel(course)}
          {start ? ` · Starts ${start}` : ""}
        </p>
        <h3>{course.title}</h3>
        <p>{courseBlurb(course)}</p>
        {course.pricing ? (
          <CoursePrice pricing={course.pricing} />
        ) : topics.length > 0 ? (
          <ul className="me-pills">
            {topics.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>
        ) : null}
        <div className="me-feature-foot">
          <Link href={href}>Full syllabus →</Link>
          <Link
            href={diagnosticHref}
            className="public-button public-button--orange public-button--compact"
          >
            Scholarship Test →
          </Link>
        </div>
      </div>
    </article>
  );
}

function CoursePrice({ pricing }: { pricing: CoursePricing }) {
  return (
    <>
      {pricing.badges.length > 0 ? (
        <ul className="me-price-badges">
          {pricing.badges.map((badge) => (
            <li key={badge}>
              {badge === "Founding pricing" ? `★ ${badge}` : badge}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="me-price">
        <span className="me-price-start">Starting at</span>
        <span className="me-price-was">{formatDollars(pricing.listPrice)}</span>
        <span className="me-price-now">
          {formatDollars(pricing.foundingPrice)}
        </span>
        <span className="me-price-per">
          /month
          <small>{pricing.priceNote}</small>
        </span>
        <span className="me-price-note">{pricingSummary(pricing)}</span>
      </div>
      {pricing.included.length > 0 ? (
        <>
          <p className="me-included-label">Everything included</p>
          <ul className="me-included">
            {pricing.included.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      ) : null}
    </>
  );
}

function diagnosticFor(course: MarketingCourse, fallback: string) {
  if (course.hasDiagnosticTest) {
    return `/diagnostic/${course.slug || course.publicId}`;
  }
  return fallback;
}

export function CourseTile({
  course,
  index = 1,
  diagnosticHref = "/courses#diagnostic",
}: {
  course: MarketingCourse;
  index?: number;
  diagnosticHref?: string;
}) {
  const href = courseHref(course);
  const start = formatCourseDate(course.startDate);
  const topics = course.topics.slice(0, 3);

  return (
    <article className="me-tile">
      <div className="me-tile-art" aria-hidden="true">
        <CourseArt course={course} index={index} />
        {start ? null : <span className="me-soon">Coming soon</span>}
      </div>
      <div className="me-tile-body">
        <p className="me-level">{courseLevel(course)}</p>
        <h3>{course.title}</h3>
        <p>{courseBlurb(course)}</p>
        {topics.length > 0 ? (
          <ul className="me-tags">
            {topics.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>
        ) : (
          <p className="me-tile-date">
            {start ? `Starts ${start}` : "Start date to be announced"}
          </p>
        )}
        <div className="me-tile-foot">
          <Link href={href}>Outline →</Link>
          <Link
            href={diagnosticFor(course, diagnosticHref)}
            className="me-notify"
          >
            Join waitlist
          </Link>
        </div>
      </div>
    </article>
  );
}

export function CourseGuidance({
  href,
  titleId = "course-guidance-title",
  heading = "h3",
  id,
  demoFallback = false,
}: {
  href?: string;
  titleId?: string;
  heading?: "h2" | "h3";
  id?: string;
  demoFallback?: boolean;
}) {
  const Title = heading;

  return (
    <aside id={id} className="me-strip" aria-labelledby={titleId}>
      <div>
        <Title id={titleId}>Not sure which course fits?</Title>
        <span>
          {demoFallback
            ? "The Scholarship Test is not open right now. Book a demo and we will help you choose a course."
            : "The Scholarship Test shows the level and recommends the right course."}
        </span>
      </div>
      {demoFallback ? (
        <BookDemoButton className="public-button public-button--dark public-button--compact">
          Book a free demo
        </BookDemoButton>
      ) : (
        <Link
          href={href ?? "/courses#diagnostic"}
          className="public-button public-button--dark public-button--compact"
        >
          Take the Scholarship Test <span aria-hidden="true">→</span>
        </Link>
      )}
    </aside>
  );
}

export function PrivatePlanCard() {
  return (
    <article className="me-tile">
      <div className="me-tile-art me-tile-art-private" aria-hidden="true">
        1 : 1
      </div>
      <div className="me-tile-body">
        <p className="me-level">Private</p>
        <h3>One student</h3>
        <p>
          One teacher and one student. A school topic, a test, or a pace that
          fits.
        </p>
        <p className="me-tile-date">Live online. Your topic.</p>
        <div className="me-tile-foot">
          <Link href="/premium">Ask for a private class →</Link>
        </div>
      </div>
    </article>
  );
}

export function CourseCard({
  course,
  index = 0,
}: {
  course: MarketingCourse;
  index?: number;
  priority?: boolean;
}) {
  return <CourseTile course={course} index={index} />;
}

export default Courses;
