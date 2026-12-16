import Link from "next/link";
import {
  AdminEmptyState,
  AdminPageHeader,
} from "~/components/admin/admin-page";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import type { WaitlistInterest, WaitlistRecord } from "~/lib/waitlist";

const joined = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function waitlistHref(courseSlug = "", page = 1) {
  const params = new URLSearchParams();
  if (courseSlug) params.set("course", courseSlug);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/admin/waitlist?${query}` : "/admin/waitlist";
}

export default function AdminWaitlist({
  interest,
  entries,
  selectedSlug,
  page,
  pageCount,
  total,
}: {
  interest: WaitlistInterest[];
  entries: WaitlistRecord[];
  selectedSlug: string;
  page: number;
  pageCount: number;
  total: number;
}) {
  const selected = interest.find((item) => item.courseSlug === selectedSlug);
  const topCount = interest[0]?.count ?? 0;
  const signupCount = interest.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Waitlist"
        description="See which coming soon course students want next, and when they can take class."
      />

      {interest.length === 0 ? (
        <AdminEmptyState
          title="No one has joined a waitlist yet"
          description="Signups from Coming soon courses will show here, with a count for each course."
        />
      ) : (
        <>
          <section aria-labelledby="waitlist-interest-heading">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2
                  id="waitlist-interest-heading"
                  className="text-base font-semibold tracking-tight"
                >
                  Interest by course
                </h2>
                <p className="mt-1 text-sm text-admin-muted-foreground">
                  {signupCount.toLocaleString()}{" "}
                  {signupCount === 1 ? "student is" : "students are"} waiting.
                  The fullest list is the strongest course to open next.
                </p>
              </div>
              {selected ? (
                <Button asChild variant="outline" size="sm">
                  <Link href="/admin/waitlist">All courses</Link>
                </Button>
              ) : null}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {interest.map((item) => {
                const active = item.courseSlug === selectedSlug;
                const leading = item.count === topCount && topCount > 0;
                return (
                  <Link
                    key={item.courseId}
                    href={waitlistHref(active ? "" : item.courseSlug)}
                    aria-current={active ? "true" : undefined}
                    className="rounded-admin outline-none focus-visible:ring-2 focus-visible:ring-admin-ring focus-visible:ring-offset-2"
                  >
                    <Card
                      className={
                        active
                          ? "h-full border-admin-primary bg-admin-muted/40"
                          : "h-full transition-colors hover:border-admin-primary/40"
                      }
                    >
                      <CardContent className="flex items-start justify-between gap-4 p-4">
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium">
                            {item.courseTitle}
                          </span>
                          {leading ? (
                            <Badge className="mt-2" variant="secondary">
                              Highest interest
                            </Badge>
                          ) : (
                            <span className="mt-1 block text-xs text-admin-muted-foreground">
                              {active
                                ? "Showing these students"
                                : "View students"}
                            </span>
                          )}
                        </span>
                        <span className="text-3xl font-semibold tabular-nums tracking-tight">
                          {item.count.toLocaleString()}
                        </span>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </section>

          <section
            aria-labelledby="waitlist-students-heading"
            className="space-y-3"
          >
            <h2
              id="waitlist-students-heading"
              className="text-base font-semibold tracking-tight"
            >
              {selected ? selected.courseTitle : "All waitlist students"}
            </h2>
            {entries.length === 0 ? (
              <AdminEmptyState
                title="No students for this course"
                description="Choose another course, or view every waitlist signup."
              />
            ) : (
              <Card className="overflow-hidden">
                <Table className="min-w-[68rem]">
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="pl-4">Course</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Number</TableHead>
                      <TableHead>Country</TableHead>
                      <TableHead>Timezone</TableHead>
                      <TableHead>Preferred class time</TableHead>
                      <TableHead className="pr-4">Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {entries.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell className="py-3 pl-4">
                          <p
                            className="max-w-40 truncate text-sm font-medium"
                            title={entry.courseTitle}
                          >
                            {entry.courseTitle}
                          </p>
                        </TableCell>
                        <TableCell className="py-3">
                          <p
                            className="max-w-36 truncate text-sm"
                            title={entry.name}
                          >
                            {entry.name}
                          </p>
                        </TableCell>
                        <TableCell className="py-3">
                          <a
                            className="block max-w-48 truncate text-sm underline-offset-2 hover:underline"
                            href={`mailto:${entry.email}`}
                            title={entry.email}
                          >
                            {entry.email}
                          </a>
                        </TableCell>
                        <TableCell className="py-3">
                          <a
                            className="whitespace-nowrap text-sm underline-offset-2 hover:underline"
                            href={`tel:${entry.contactNumber.replace(/[^\d+]/g, "")}`}
                          >
                            {entry.contactNumber}
                          </a>
                        </TableCell>
                        <TableCell className="py-3 text-sm">
                          {entry.country}
                        </TableCell>
                        <TableCell className="py-3 text-sm">
                          {entry.timezone.replaceAll("_", " ")}
                        </TableCell>
                        <TableCell className="max-w-64 py-3 text-sm">
                          {entry.preferredTime}
                        </TableCell>
                        <TableCell className="whitespace-nowrap py-3 pr-4 text-xs text-admin-muted-foreground">
                          {joined.format(new Date(entry.createdAt))}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            )}
            {pageCount > 1 ? (
              <nav
                aria-label="Waitlist pages"
                className="flex items-center justify-between gap-3 text-sm"
              >
                <p className="text-admin-muted-foreground">
                  Page {page} of {pageCount}
                </p>
                <div className="flex gap-2">
                  {page > 1 ? (
                    <Button asChild variant="outline" size="sm">
                      <Link href={waitlistHref(selectedSlug, page - 1)}>
                        Previous
                      </Link>
                    </Button>
                  ) : null}
                  {page < pageCount ? (
                    <Button asChild variant="outline" size="sm">
                      <Link href={waitlistHref(selectedSlug, page + 1)}>
                        Next
                      </Link>
                    </Button>
                  ) : null}
                </div>
              </nav>
            ) : total > 0 ? (
              <p className="text-xs text-admin-muted-foreground">
                {total.toLocaleString()} {total === 1 ? "student" : "students"}
                {selected ? ` for ${selected.courseTitle}` : ""}.
              </p>
            ) : null}
          </section>
        </>
      )}
    </div>
  );
}
