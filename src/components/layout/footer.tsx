import Image from "next/image";
import Link from "next/link";
import FooterBanner from "~/components/layout/footer-banner";
import { readHomeCatalog } from "~/lib/public-reads";
import type { MarketingCourse } from "~/types";

function courseHref(courses: MarketingCourse[], ...needles: string[]) {
  const match = courses.find((course) => {
    const title = course.title.toLowerCase();
    const slug = course.slug.toLowerCase();
    return needles.some((needle) => {
      const normalized = needle.toLowerCase();
      return (
        title.includes(normalized) ||
        slug.includes(normalized.replaceAll(" ", "-"))
      );
    });
  });
  return match ? `/course/${match.slug || match.publicId}` : "/#courses";
}

function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="footer-whatsapp shrink-0"
      aria-hidden="true"
    >
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3.35a8.4 8.4 0 0 0-7.28 12.62L3.2 20.65l4.9-1.3A8.4 8.4 0 1 0 12 3.35Z"
      />
      <path
        fill="currentColor"
        d="M8.15 7.55c.26-.34.76-.42 1.12-.16l1.02.6c.34.2.46.62.3 1l-.46 1.02c-.12.26-.04.56.18.72 1.02 1.1 2.08 2.08 3.28 2.96.2.16.48.2.7.06l1.02-.46c.38-.18.84-.02 1.04.36l.6 1.02c.26.36.18.86-.16 1.12l-.52.4c-.42.32-1 .4-1.52.2-1.42-.52-3.2-1.52-4.56-3.08-1.36-1.56-2.12-3.28-2.36-4.62-.12-.52.04-1.1.42-1.46l.4-.48Z"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="mt-0.5 h-4 w-4 shrink-0"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

const Footer = async () => {
  const { courses, hasCommonTest } = await readHomeCatalog();
  const diagnosticHref = hasCommonTest ? "/diagnostic/common" : "/#courses";
  const explore = [
    ["/", "Home"],
    ["/#courses", "Courses"],
    ["/#how-it-works", "How it works"],
    ["/#about-us", "About us"],
    ["/#testimonials", "Success stories"],
    ["/career", "Careers"],
  ] as const;
  const learn = [
    {
      href: courseHref(courses, "ap calculus ab", "calculus ab"),
      label: "AP Calculus AB",
      featured: true,
    },
    {
      href: courseHref(courses, "ap calculus bc", "calculus bc"),
      label: "AP Calculus BC",
    },
    {
      href: courseHref(courses, "ap precalculus", "precalculus"),
      label: "AP Precalculus",
    },
    {
      href: courseHref(courses, "algebra 1", "algebra"),
      label: "Algebra 1 & 2",
    },
    { href: diagnosticHref, label: "Free Scholarship Test" },
    { href: "/premium", label: "1:1 Custom course" },
  ];

  return (
    <footer className="site-footer">
      <FooterBanner href={diagnosticHref} />
      <div className="footer-body">
        <div className="site-container">
          <div className="footer-main">
            <div className="footer-brand">
              <Link href="/" className="brand" aria-label="MathEncode home">
                <Image
                  src="/logo_white.svg"
                  alt=""
                  width={34}
                  height={38}
                  unoptimized
                  className="brand-mark"
                />
                <Image
                  src="/wordmark-white.svg"
                  alt=""
                  width={243}
                  height={28}
                  unoptimized
                  className="brand-wordmark"
                />
              </Link>
              <p>
                Live classes for AP Precalculus, Calculus AB, and Calculus BC.
              </p>
            </div>
            <div>
              <h3>Explore</h3>
              <ul>
                {explore.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href}>{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Learn with us</h3>
              <ul>
                {learn.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className={item.featured ? "is-featured" : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="footer-contact">
              <h3>Say hello</h3>
              <ul>
                <li>
                  <a
                    href="https://wa.me/918287357311"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsAppIcon />
                    <span className="footer-contact-meta">
                      <span>+91-8287357311</span>
                      <small>WhatsApp</small>
                    </span>
                  </a>
                </li>
                <li>
                  <a href="mailto:learn@mathencode.com">
                    <MailIcon />
                    <span className="footer-contact-meta">
                      <span>learn@mathencode.com</span>
                      <small>Email</small>
                    </span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <p className="footer-wordmark" aria-hidden="true">
            <Image
              src="/wordmark-white.svg"
              alt=""
              width={525}
              height={61}
              unoptimized
            />
          </p>
          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} MathEncode</p>
            <p>
              Developed by{" "}
              <a
                href="https://chahatkesh.me"
                target="_blank"
                rel="noopener noreferrer"
              >
                chahatkesh.me
              </a>
            </p>
            <nav className="footer-legal" aria-label="Legal">
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/refund">Refunds</Link>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
