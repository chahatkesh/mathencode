import AdminWaitlist from "~/components/features/admin-waitlist";
import { requireAdminPage } from "~/lib/auth";
import { parseInboxPage } from "~/lib/inbox-page";
import { loadWaitlist } from "~/lib/waitlist";

export default async function WaitlistPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string | string[];
    course?: string | string[];
  }>;
}) {
  await requireAdminPage();
  const params = await searchParams;
  const page = parseInboxPage(params.page);
  const course = Array.isArray(params.course)
    ? params.course[0]
    : (params.course ?? "");
  const data = await loadWaitlist(page, course);
  return (
    <AdminWaitlist
      interest={data.interest}
      entries={data.entries}
      selectedSlug={data.selectedSlug}
      page={data.page}
      pageCount={data.pageCount}
      total={data.total}
    />
  );
}
