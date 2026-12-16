import { ogContentType, ogSize, renderOgImage } from "~/lib/og";

export const alt = "MathEncode refund policy";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";

export default function Image() {
  return renderOgImage({
    eyebrow: "Refunds",
    title: "Refund Policy",
    description: "When and how MathEncode refunds course fees.",
    detail: "learn@mathencode.com",
  });
}
