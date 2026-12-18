"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BookDemoButton } from "~/components/layout/book-demo-button";
import { courseBlurb } from "~/lib/course-copy";
import { formatCourseDate } from "~/lib/course-format";
import { formatDollars, type CoursePricing } from "~/lib/course-pricing";
import type { MarketingCourse } from "~/types";
import { CourseArt } from "./course-art";
import { WaitlistDialog } from "./waitlist-form";

const filters = ["All courses", "AP", "SAT"] as const;

const Courses = ({
  courses,
  unavailable = false,
  hasCommonTest = false,
}: {
  courses: MarketingCourse[];
  unavailable?: boolean;
  hasCommonTest?: boolean;
}) => {
  const diagnosticHref = hasCommonTest ? "/diagnostic/common" : "/#courses";

  return (
    <section
      id="courses"
      className="me-courses"
      aria-labelledby="courses-title"
    >
      <CourseBoard
        courses={courses}
        unavailable={unavailable}
        diagnosticHref={diagnosticHref}
        heading="h2"
        titleId="courses-title"
      />
      <CourseNextSteps
        diagnosticHref={diagnosticHref}
        courseTitle={courses.find((course) => course.enrolling)?.title ?? null}
        testOpen={hasCommonTest}
      />
    </section>
  );
};

export function CourseBoard({
  courses,
  unavailable = false,
  diagnosticHref,
  heading = "h2",
  titleId = "courses-title",
}: {
  courses: MarketingCourse[];
  unavailable?: boolean;
  diagnosticHref: string;
  heading?: "h1" | "h2";
  titleId?: string;
}) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All courses");
  const Title = heading;
  const featured = useMemo(
    () => courses.find((course) => course.enrolling) ?? null,
    [courses],
  );
  const rest = useMemo(() => {
    const visible = filterCourses(courses, filter);
    return featured
      ? visible.filter((course) => course.id !== featured.id)
      : visible;
  }, [courses, filter, featured]);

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
      ) : !featured && rest.length === 0 ? (
        <p className="public-empty-state me-course-empty">
          {courses.length === 0
            ? "New courses will be listed here soon."
            : "No courses in this group yet."}
        </p>
      ) : (
        <div className="me-course-board">
          {featured ? (
            <div
              className={
                rest.length
                  ? "me-course-split"
                  : "me-course-split me-course-split--solo"
              }
            >
              <FeaturedCourse
                course={featured}
                diagnosticHref={diagnosticHref}
              />
              {rest.length ? (
                <ul className="me-soon-list" data-count={rest.length}>
                  {rest.map((course, index) => (
                    <li key={course.id}>
                      <CourseSoonRow course={course} index={index + 1} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : (
            <ul
              className="me-soon-list me-soon-list--solo"
              data-count={rest.length}
            >
              {rest.map((course, index) => (
                <li key={course.id}>
                  <CourseSoonRow course={course} index={index + 1} />
                </li>
              ))}
            </ul>
          )}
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
  return courses.filter((course) => course.category === filter);
}

function courseHref(course: MarketingCourse) {
  return `/course/${course.slug || course.publicId}`;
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
  const eyebrow = [course.category, start ? `Starts ${start}` : ""]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="me-feature">
      <div className="me-feature-art" aria-hidden="true">
        <CourseArt course={course} />
        <span className="me-live">Enrolling now</span>
      </div>
      <div className="me-feature-body">
        {eyebrow ? <p className="me-level">{eyebrow}</p> : null}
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
          <Link href={href}>Full syllabus</Link>
          <Link
            href={diagnosticHref}
            className="public-button public-button--orange public-button--compact"
          >
            Scholarship Test
          </Link>
        </div>
      </div>
    </article>
  );
}

function CoursePrice({ pricing }: { pricing: CoursePricing }) {
  return (
    <div className="me-price">
      <span className="me-price-start">Starting at</span>
      <span className="me-price-was">{formatDollars(pricing.listPrice)}</span>
      <span className="me-price-now">
        {formatDollars(pricing.foundingPrice)}
      </span>
      <span className="me-price-per">/month</span>
    </div>
  );
}

function CourseSoonRow({
  course,
  index = 1,
}: {
  course: MarketingCourse;
  index?: number;
}) {
  const blurb = courseBlurb(course);
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const label = ["Coming soon", course.category].filter(Boolean).join(" · ");

  return (
    <>
      <article className="me-soon-row">
        <div className="me-soon-art" aria-hidden="true">
          <CourseArt course={course} index={index} />
        </div>
        <div className="me-soon-copy">
          <p className="me-level">{label}</p>
          <h3>{course.title}</h3>
          {blurb ? <p>{blurb}</p> : null}
        </div>
        <button
          type="button"
          className="me-waitlist"
          onClick={() => setWaitlistOpen(true)}
        >
          Join waitlist
        </button>
      </article>
      <WaitlistDialog
        course={{ slug: course.slug, title: course.title }}
        open={waitlistOpen}
        onClose={() => setWaitlistOpen(false)}
      />
    </>
  );
}

export function CourseTile({
  course,
  index = 1,
}: {
  course: MarketingCourse;
  index?: number;
}) {
  const blurb = courseBlurb(course);
  const [waitlistOpen, setWaitlistOpen] = useState(false);

  return (
    <article className="me-tile me-tile--soon">
      <div className="me-tile-art" aria-hidden="true">
        <CourseArt course={course} index={index} />
        <span className="me-soon">Coming soon</span>
      </div>
      <div className="me-tile-body">
        {course.category ? <p className="me-level">{course.category}</p> : null}
        <h3>{course.title}</h3>
        {blurb ? <p>{blurb}</p> : null}
        <button
          type="button"
          className="me-waitlist"
          onClick={() => setWaitlistOpen(true)}
        >
          Join waitlist
        </button>
      </div>
      <WaitlistDialog
        course={{ slug: course.slug, title: course.title }}
        open={waitlistOpen}
        onClose={() => setWaitlistOpen(false)}
      />
    </article>
  );
}

function CourseNextSteps({
  diagnosticHref,
  courseTitle,
  testOpen,
}: {
  diagnosticHref: string;
  courseTitle: string | null;
  testOpen: boolean;
}) {
  return (
    <div className="me-paths">
      <article className="me-path me-path--test">
        <div className="me-path-copy">
          <h3>
            {courseTitle
              ? `Ready for ${courseTitle}?`
              : "Not sure which course fits?"}
          </h3>
          <p>
            {testOpen
              ? "The free Scholarship Test shows where you stand and can unlock up to 25% off."
              : "The Scholarship Test is not open right now. Book a demo and we will help you choose a course."}
          </p>
        </div>
        {testOpen ? (
          <Link
            href={diagnosticHref}
            className="public-button public-button--dark public-button--compact"
          >
            Take the free test
          </Link>
        ) : (
          <BookDemoButton className="public-button public-button--dark public-button--compact">
            Book a Parent Session
          </BookDemoButton>
        )}
      </article>
      <article className="me-path me-path--private">
        <span className="me-path-mark">1:1</span>
        <div className="me-path-copy">
          <h3>
            One teacher. One student. <em>Any subject.</em>
          </h3>
          <p>
            Math, science, coding, languages, music or art. We find the teacher,
            and you meet them before you pay.
          </p>
        </div>
        <Link
          href="/premium#request"
          className="public-button public-button--orange public-button--compact"
        >
          Tell us what you need
        </Link>
      </article>
    </div>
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
