"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BookDemoButton } from "~/components/layout/book-demo-button";
import { courseBlurb } from "~/lib/course-copy";
import { formatCourseDate } from "~/lib/course-format";
import type { MarketingCourse } from "~/types";

const filters = ["All courses", "AP", "Algebra"] as const;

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
  const featuredIndex = visible.findIndex((course) =>
    Boolean(formatCourseDate(course.startDate)),
  );
  const leadIndex = featuredIndex >= 0 ? featuredIndex : 0;
  const featured = visible[leadIndex] ?? null;
  const rest = visible.filter((_, index) => index !== leadIndex);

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
        <div className="me-course-grid">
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

function filterCourses(
  courses: MarketingCourse[],
  filter: (typeof filters)[number],
) {
  if (filter === "All courses") return courses;
  const needle = filter.toLowerCase();
  return courses.filter((course) => {
    const haystack = `${course.title} ${course.slug}`.toLowerCase();
    return haystack.includes(needle);
  });
}

function courseHref(course: MarketingCourse) {
  return `/course/${course.slug || course.publicId}`;
}

function courseLevel(course: MarketingCourse) {
  const title = course.title.toLowerCase();
  if (title.includes("algebra")) return "Foundations";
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
        <CourseArt index={0} dark />
        {start ? <span className="me-live">Enrolling now</span> : null}
      </div>
      <div className="me-feature-body">
        <p className="me-level">
          {courseLevel(course)}
          {start ? ` · Starts ${start}` : ""}
        </p>
        <h3>{course.title}</h3>
        <p>{courseBlurb(course)}</p>
        {topics.length > 0 ? (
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
            Free diagnostic →
          </Link>
        </div>
      </div>
    </article>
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
        <CourseArt index={index} />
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
            ? "The free diagnostic is not open right now. Book a demo and we will help you choose a course."
            : "A free MCQ diagnostic shows the level and recommends the right one."}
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
          Take the free diagnostic <span aria-hidden="true">→</span>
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

function CourseArt({ index, dark = false }: { index: number; dark?: boolean }) {
  const fill = dark
    ? "#2a2c33"
    : ["#dbe7f7", "#f6dbe8", "#fbe3d1", "#f3ede4"][index % 4];
  const line = dark
    ? "#33363e"
    : ["#c5d6ee", "#ecc6d8", "#f2cfb6", "#e7dfd3"][index % 4];
  return (
    <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="220" fill={fill} />
      <g stroke={line} strokeWidth="1">
        {Array.from({ length: 17 }, (_, step) => (
          <line
            key={`v${step}`}
            x1={step * 24}
            y1="0"
            x2={step * 24}
            y2="220"
          />
        ))}
        {Array.from({ length: 10 }, (_, step) => (
          <line
            key={`h${step}`}
            x1="0"
            y1={step * 24}
            x2="400"
            y2={step * 24}
          />
        ))}
      </g>
      <path
        d="M30 180 C 120 176, 160 120, 220 90 S 320 36, 380 28"
        fill="none"
        stroke={dark ? "#f3ede4" : "#23252b"}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle
        cx="220"
        cy="90"
        r="6"
        fill={dark ? "#1f2126" : "#fff"}
        stroke="#e0532c"
        strokeWidth="3"
      />
    </svg>
  );
}

export default Courses;
