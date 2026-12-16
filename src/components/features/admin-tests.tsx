"use client";

import { type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AdminPageHeader,
  AdminEmptyState,
} from "~/components/admin/admin-page";
import { Badge } from "~/components/ui/badge";
import { Card } from "~/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "~/components/ui/table";
import { cn } from "~/lib/utils";
import type { AdminTestListItem } from "~/types";

function testStatus(item: AdminTestListItem) {
  if (!item.test) return "Not created";
  return item.test.published ? "Published" : "Draft";
}

function questionLabel(test: NonNullable<AdminTestListItem["test"]>) {
  const asked = test.questionsPerAttempt;
  if (asked > 0 && asked !== test.questionCount) {
    return `${asked} of ${test.questionCount}`;
  }
  return String(test.questionCount);
}

export default function AdminTests({
  initial,
}: {
  initial: AdminTestListItem[];
}) {
  const router = useRouter();
  const items = initial;

  function openTest(id: string) {
    router.push(`/admin/tests/${id}`);
  }

  function openFromRow(event: MouseEvent<HTMLTableRowElement>, id: string) {
    const target = event.target;
    if (target instanceof Element && target.closest("a, button")) return;
    openTest(id);
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Scholarship Test"
        description="The test students take when they are choosing a course."
      />
      {items.length === 0 ? (
        <AdminEmptyState
          title="Scholarship Test is unavailable"
          description="The test could not be loaded."
        />
      ) : (
        <Card className="overflow-hidden">
          <section aria-label="Scholarship Test">
            <Table className="min-w-[48rem] table-fixed">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-[28%] pl-4" scope="col">
                    Test
                  </TableHead>
                  <TableHead className="w-[28%]" scope="col">
                    Title
                  </TableHead>
                  <TableHead className="w-[14%]" scope="col">
                    Questions
                  </TableHead>
                  <TableHead className="w-[14%]" scope="col">
                    Time
                  </TableHead>
                  <TableHead className="w-[16%] pr-4" scope="col">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => {
                  const status = testStatus(item);
                  return (
                    <TableRow
                      key={item.course.id}
                      tabIndex={0}
                      className={cn(
                        "cursor-pointer focus-visible:bg-admin-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-admin-ring",
                      )}
                      aria-label={`${item.test ? "Edit" : "Create"} test for ${item.course.title}`}
                      onClick={(event) => openFromRow(event, item.course.id)}
                      onKeyDown={(event) => {
                        if (event.target !== event.currentTarget) return;
                        if (event.key !== "Enter" && event.key !== " ") return;
                        event.preventDefault();
                        openTest(item.course.id);
                      }}
                    >
                      <TableCell className="py-3 pl-4">
                        <p
                          className="truncate text-sm font-medium"
                          title={item.course.title}
                        >
                          {item.course.title}
                        </p>
                      </TableCell>
                      <TableCell className="py-3">
                        <p
                          className="truncate text-sm"
                          title={item.test?.title ?? "Not created"}
                        >
                          {item.test?.title ?? "Not created"}
                        </p>
                      </TableCell>
                      <TableCell className="py-3 text-sm tabular-nums">
                        {item.test ? questionLabel(item.test) : "—"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap py-3 text-sm">
                        {item.test?.timeLimitMinutes
                          ? `${item.test.timeLimitMinutes} min`
                          : "—"}
                      </TableCell>
                      <TableCell className="py-3 pr-4">
                        <Badge
                          variant={
                            status === "Published" ? "default" : "secondary"
                          }
                        >
                          {status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </section>
        </Card>
      )}
    </div>
  );
}
