import dynamic from "next/dynamic";
import Courses from "~/components/features/courses";
import About from "~/components/features/about";
import Hero from "~/components/features/hero";
import ScholarshipRewards from "~/components/features/scholarship-rewards";
import type { MarketingCourse } from "~/types";

const Testimonial = dynamic(() => import("~/components/features/testimonial"));
const ContactForm = dynamic(() => import("~/components/features/contact-form"));

export default function Home({
  courses,
  coursesUnavailable = false,
  hasCommonTest = false,
}: {
  courses: MarketingCourse[];
  coursesUnavailable?: boolean;
  hasCommonTest?: boolean;
}) {
  return (
    <div>
      <Hero hasCommonTest={hasCommonTest} />
      <Courses
        courses={courses}
        unavailable={coursesUnavailable}
        hasCommonTest={hasCommonTest}
      />
      <ScholarshipRewards
        hasCommonTest={hasCommonTest}
        pricing={
          courses.find((course) => course.enrolling)?.pricing ??
          courses.find((course) => course.pricing)?.pricing ??
          null
        }
      />
      <About courseCount={courses.length} hasCommonTest={hasCommonTest} />
      <Testimonial
        diagnosticHref={
          hasCommonTest ? "/diagnostic/common" : "/courses#diagnostic"
        }
      />
      <ContactForm />
    </div>
  );
}
