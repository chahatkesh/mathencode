import { COMMON_TEST_KEY } from "~/lib/diagnostics";
import { ogContentType, ogSize, renderOgImage } from "~/lib/og";
import { diagnosticSummary } from "~/lib/seo";
import { readCommonDiagnosticPage } from "~/lib/public-reads";

export const alt = "MathEncode Scholarship Test";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";
export const revalidate = 3600;

function detailFor(minutes: number) {
  return minutes > 0 ? `${minutes} min` : "Free";
}

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (id !== COMMON_TEST_KEY) {
    return renderOgImage({
      eyebrow: "Scholarship Test",
      title: "Test unavailable",
      description: "This MathEncode Scholarship Test could not be loaded.",
    });
  }

  const result = await readCommonDiagnosticPage();
  if (result.status !== "ok") {
    return renderOgImage({
      eyebrow: "Scholarship Test",
      title: "Test unavailable",
      description: "This MathEncode Scholarship Test could not be loaded.",
    });
  }
  return renderOgImage({
    eyebrow: "Scholarship Test",
    title: result.test.title,
    description: diagnosticSummary(
      result.test.instructions,
      "For students who are not sure which course to take.",
    ),
    detail: detailFor(result.test.timeLimitMinutes),
  });
}
