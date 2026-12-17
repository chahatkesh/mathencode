import { type NextRequest } from "next/server";
import { startDiagnosticAttempt } from "~/lib/diagnostics";
import { jsonError, jsonOk, readJson, serverError } from "~/lib/http";
import { diagnosticStartSchema } from "~/lib/validations";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const body = await readJson(request);
    if (!body.ok) return body.response;
    const parsed = diagnosticStartSchema.safeParse(body.body);
    if (!parsed.success) {
      return jsonError(
        parsed.error.issues[0]?.message ?? "Enter a valid email.",
        400,
      );
    }
    const { id } = await context.params;
    const attempt = await startDiagnosticAttempt(id, parsed.data.email);
    if (!attempt) {
      return jsonError("This Scholarship Test is not available.", 404);
    }
    return jsonOk(attempt, 201);
  } catch (error) {
    return serverError(error, "Error starting diagnostic test");
  }
}
