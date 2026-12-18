import { ogContentType, ogSize, renderOgImage } from "~/lib/og";

export const alt = "1:1 classes in any subject at MathEncode";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";

export default function Image() {
  return renderOgImage({
    eyebrow: "1:1 Classes",
    title: "One teacher. One student. Any subject.",
    description:
      "Tell us what to learn. We find the teacher. You meet them before you pay.",
  });
}
