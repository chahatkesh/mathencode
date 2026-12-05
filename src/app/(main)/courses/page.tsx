import type { Metadata } from "next";
import { CourseBoard, CourseGuidance } from "~/components/features/courses";
import JsonLd from "~/components/seo/json-ld";
import { unavailableCatalog } from "~/lib/catalog-cache";
import { readHomeCatalog } from "~/lib/public-reads";
import { coursesMetadata, coursesPageGraph } from "~/lib/seo";

export const revalidate = 120;

export const metadata: Metadata = coursesMetadata;

export default async function CoursesPage() {
  const catalog = await readHomeCatalog();
  if (catalog.coursesUnavailable) return unavailableCatalog();

  return (
    <div className="courses-page">
      <JsonLd
        data={coursesPageGraph({
          courses: catalog.courses,
          hasCommonTest: catalog.hasCommonTest,
        })}
      />
      <section
        className="courses-catalog me-courses me-courses-page"
        aria-labelledby="courses-title"
      >
        <CourseBoard
          courses={catalog.courses}
          diagnosticHref={
            catalog.hasCommonTest ? "/diagnostic/common" : "/courses#diagnostic"
          }
          heading="h1"
          titleId="courses-title"
          showPrivate
        />
        <CourseGuidance
          id="diagnostic"
          heading="h2"
          titleId="diagnostic-title"
          href="/diagnostic/common"
          demoFallback={!catalog.hasCommonTest}
        />
      </section>
    </div>
  );
}
