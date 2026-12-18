import Image from "next/image";
import Link from "next/link";
import { CourseArt } from "~/components/features/course-art";
import { JoinWaitlistButton } from "~/components/features/waitlist-form";
import { BookDemoButton } from "~/components/layout/book-demo-button";
import { outcomeStats } from "~/data/public-facts";
import { courseBlurb } from "~/lib/course-copy";
import { formatCourseDate } from "~/lib/course-format";
import { formatDollars } from "~/lib/course-pricing";
import type { MarketingCourse } from "~/types";
import "~/styles/scholarship.css";

function CourseFaq() {
  const items = [
    {
      q: "How does payment work?",
      a: "Your exact price, with any scholarship, is shared in the free parent session.",
    },
    {
      q: "What time are classes?",
      a: "Class times are built around US after-school hours. Tell us your time zone when you register, and the batch is set to fit.",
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
  const testHref = scholarshipHref;
  const testLabel = "Take the Scholarship Test";
  const saveLabel = "Save up to 25% with the Scholarship Test";
  const comingSoon = course.enrolling !== true;
  const waitlistCourse = { slug: course.slug, title: course.title };
  const start = course.enrolling ? formatCourseDate(course.startDate) : null;
  const topics = course.topics;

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
            {course.pricing ? (
              <div className="cd-price">
                <div>
                  <small>Starting at</small>
                  <s>{formatDollars(course.pricing.listPrice)}</s>
                </div>
                <b>{formatDollars(course.pricing.foundingPrice)}</b>
                <span>/month</span>
              </div>
            ) : null}
            <Link className="cd-save" href={testHref}>
              {saveLabel}
            </Link>
            <div className="cd-ctas">
              {comingSoon ? (
                <JoinWaitlistButton
                  course={waitlistCourse}
                  className="public-button public-button--orange"
                />
              ) : (
                <Link
                  href={testHref}
                  className="public-button public-button--orange"
                >
                  {testLabel}
                </Link>
              )}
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
        </div>

        {topics.length > 0 ? (
          <>
            <div className="cd-head">
              <h2>
                The <em>syllabus.</em>
              </h2>
            </div>
            <ol className="cd-syllabus">
              {topics.map((topic, index) => (
                <li key={topic}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {topic}
                </li>
              ))}
            </ol>
          </>
        ) : null}

        <div className="cd-split">
          <div className="cd-teacher">
            <div className="cd-photo">
              <Image
                src="/chirag.jpg"
                alt="Chirag, founder and lead math teacher"
                fill
                sizes="150px"
              />
            </div>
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
        </div>

        <div className="cd-head">
          <h2>
            Questions <em>parents ask.</em>
          </h2>
        </div>
        <CourseFaq />

        <section className="cd-final">
          <div>
            {comingSoon ? (
              <>
                <h2>
                  Join the <em>waitlist.</em>
                </h2>
                <p>
                  Tell us when you can study. We’ll email you when this course
                  opens.
                </p>
              </>
            ) : (
              <>
                <h2>
                  Start with the free
                  <br />
                  <em>Scholarship Test.</em>
                </h2>
                <p>Score 85% or higher and unlock 25% off.</p>
              </>
            )}
          </div>
          {comingSoon ? (
            <JoinWaitlistButton
              course={waitlistCourse}
              className="public-button public-button--orange"
            />
          ) : (
            <Link
              href={testHref}
              className="public-button public-button--orange"
            >
              {testLabel}
            </Link>
          )}
        </section>
      </div>
    </div>
  );
};

export default CourseDetail;
