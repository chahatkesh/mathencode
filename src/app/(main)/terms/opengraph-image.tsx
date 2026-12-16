import { ogContentType, ogSize, renderOgImage } from "~/lib/og";

export const alt = "MathEncode terms and conditions";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";

export default function Image() {
  return renderOgImage({
    eyebrow: "Terms",
    title: "Terms & Conditions",
    description: "The rules for the site, the Scholarship Test, and classes.",
    detail: "learn@mathencode.com",
  });
}
