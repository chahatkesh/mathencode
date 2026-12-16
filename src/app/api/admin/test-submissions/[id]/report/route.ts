import { type NextRequest, NextResponse } from "next/server";
import { getSubmission } from "~/lib/diagnostics";
import { jsonError, requireAdmin, serverError } from "~/lib/http";
import {
  renderSubmissionReport,
  reportFilename,
} from "~/lib/submission-report-pdf";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const submission = await getSubmission(id);
    if (!submission) return jsonError("Submission not found", 404);
    const pdf = await renderSubmissionReport(submission);
    const filename = reportFilename(submission.studentName);
    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return serverError(error, "Error preparing scholarship report");
  }
}
