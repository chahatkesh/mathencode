import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { BookDemoButton } from "~/components/layout/book-demo-button";
import SectionHeading from "~/components/layout/section-heading";
import { courseBlurb } from "~/lib/course-copy";
import { formatCourseDate } from "~/lib/course-format";
import type { MarketingCourse } from "~/types";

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
    <section id="courses" className="public-section courses-section">
      <div className="site-container">
        <div className="section-topline">
          <SectionHeading
            align="left"
            title={
              <>
                Explore <span className="scribble">Courses</span>
              </>
            }
            subtitle="See what each course covers and when it starts."
          />
          <Link href="/courses" className="text-link">
            Explore All <ArrowUpRight aria-hidden />
          </Link>
        </div>
        <div className="course-grid">
          {unavailable ? (
            <p className="public-empty-state col-span-full">
              Courses are temporarily unavailable. Please try again shortly.
            </p>
          ) : courses.length === 0 ? (
            <p className="public-empty-state col-span-full">
              New courses will be listed here soon.
            </p>
          ) : null}
          {courses.map((course, index) => (
            <CourseCard key={course.id} course={course} index={index} />
          ))}
        </div>
        <CourseGuidance href={diagnosticHref} />
      </div>
    </section>
  );
};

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
    <aside id={id} className="course-guidance" aria-labelledby={titleId}>
      <div className="course-guidance-copy">
        <Title id={titleId} className="course-guidance-title">
          Not sure which course fits?
        </Title>
        <p>
          {demoFallback
            ? "The free diagnostic is not open right now. Book a demo and we will help you choose a course."
            : "A free diagnostic shows your level and a sensible place to start."}
        </p>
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
          Take the free diagnostic <ArrowUpRight aria-hidden />
        </Link>
      )}
    </aside>
  );
}

const coursePhotos = [
  "mathematics.svg",
  "online-learning.svg",
  "calculator.svg",
  "teaching.svg",
];

export function PrivatePlanCard() {
  return (
    <article className="course-card course-card--private">
      <Link href="/premium">
        <h3>One student</h3>
        <p className="course-description">
          One teacher and one student. A school topic, a test, or a pace that
          fits.
        </p>
        <p className="course-date">Live online. Your topic.</p>
        <div className="course-image course-private-mark" aria-hidden="true">
          1 : 1
        </div>
        <span className="course-link">
          Ask for a private class <ArrowUpRight aria-hidden />
        </span>
      </Link>
    </article>
  );
}

export function CourseCard({
  course,
  index = 0,
  priority = false,
}: {
  course: MarketingCourse;
  index?: number;
  priority?: boolean;
}) {
  const href = `/course/${course.slug || course.publicId}`;
  const start = formatCourseDate(course.startDate);

  return (
    <article className="course-card">
      <Link href={href}>
        <h3>{course.title}</h3>
        <p className="course-description">{courseBlurb(course)}</p>
        <p className="course-date">
          <CalendarDays aria-hidden />
          {start ? `Starts ${start}` : "Start date to be announced"}
        </p>
        <div className="course-image">
          <Image
            src={`/assets/learning/${coursePhotos[index % coursePhotos.length]}`}
            alt=""
            fill
            priority={priority}
            sizes="(max-width: 479px) 85vw, (max-width: 1100px) 45vw, 420px"
          />
        </div>
        <span className="course-link">
          Explore course <ArrowUpRight aria-hidden />
        </span>
      </Link>
    </article>
  );
}

export default Courses;
