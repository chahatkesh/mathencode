import { ogContentType, ogSize, renderOgImage } from "~/lib/og";

export const alt = "MathEncode, AP/SAT math preparation";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";

export default function Image() {
  return renderOgImage({
    eyebrow: "AP/SAT math preparation",
    title: "Prepare for AP/SAT exams with a clear plan",
    description:
      "A free diagnostic, the right course, then practice before exam day.",
    detail: "Explore courses",
  });
}
