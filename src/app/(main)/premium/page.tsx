import { ArrowRight } from "lucide-react";
import PremiumRequest from "~/components/features/premium-request";
import JsonLd from "~/components/seo/json-ld";
import { readPublicCourse } from "~/lib/public-reads";
import { premiumGraph, premiumMetadata } from "~/lib/seo";
import "~/styles/public-premium.css";

export const metadata = premiumMetadata;

const satellites = [
  {
    label: "Math",
    mark: "∑",
    tone: "math",
    style: { left: "46%", top: "9%" },
    delay: "0s",
  },
  {
    label: "Physics",
    mark: "⚛",
    tone: "sky",
    style: { left: "74%", top: "24%" },
    delay: "-1s",
  },
  {
    label: "Coding",
    mark: "</>",
    tone: "lime",
    style: { left: "77%", top: "58%" },
    delay: "-2s",
  },
  {
    label: "Piano",
    mark: "♪",
    tone: "pink",
    style: { left: "58%", top: "80%" },
    delay: "-3s",
  },
  {
    label: "Art",
    mark: "✎",
    tone: "sand",
    style: { left: "18%", top: "78%" },
    delay: "-1.5s",
  },
  {
    label: "Essays",
    mark: "Aa",
    tone: "peach",
    style: { left: "5%", top: "50%" },
    delay: "-2.5s",
  },
  {
    label: "Spanish",
    mark: "文",
    tone: "sky",
    style: { left: "12%", top: "18%" },
    delay: "-0.5s",
  },
];

function courseParam(value: string | undefined) {
  const param = value?.trim() ?? "";
  if (!param || param.length > 80) return null;
  if (!/^[a-z0-9-]+$/i.test(param)) return null;
  return param;
}

export default async function PremiumPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const { from } = await searchParams;
  const param = courseParam(from);
  let sourceCourse = "";
  if (param) {
    const result = await readPublicCourse(param);
    if (result.status === "ok") sourceCourse = result.course.title;
  }

  return (
    <div className="premium-page">
      <JsonLd data={premiumGraph()} />
      <section className="premium-hero" aria-labelledby="premium-title">
        <div className="site-container premium-hero-grid">
          <div className="premium-hero-copy">
            <p className="public-eyebrow">MathEncode 1:1 · Live online</p>
            <h1 id="premium-title">
              One teacher.
              <br />
              One student.
              <br />
              <em>Any subject.</em>
            </h1>
            <p className="public-lead">
              Math, science, coding, languages, music or art. Tell us what your
              child wants to learn, and we&apos;ll find the right teacher for
              it.
            </p>
            <div className="premium-facts">
              <span>
                <b>1 : 1</b> live online
              </span>
              <span>Any grade or level</span>
              <span>Set to your time zone</span>
            </div>
            <div className="premium-ctas">
              <a
                className="public-button public-button--orange"
                href="#subjects"
              >
                Choose a subject
                <ArrowRight aria-hidden="true" />
              </a>
              <a
                className="public-button public-button--outline"
                href="#request"
              >
                Tell us in your words
              </a>
            </div>
          </div>
          <div className="premium-orbit" aria-hidden="true">
            <div className="premium-orbit-ring premium-orbit-ring-inner" />
            <div className="premium-orbit-ring premium-orbit-ring-outer" />
            <div className="premium-orbit-core">
              <b>
                Your
                <br />
                child
              </b>
              <span>+ the right teacher</span>
            </div>
            {satellites.map((item) => (
              <div
                key={item.label}
                className={`premium-satellite premium-satellite--${item.tone}`}
                style={{ ...item.style, animationDelay: item.delay }}
              >
                <i>{item.mark}</i>
                {item.label}
              </div>
            ))}
          </div>
        </div>
      </section>
      <PremiumRequest sourceCourse={sourceCourse} />
    </div>
  );
}
