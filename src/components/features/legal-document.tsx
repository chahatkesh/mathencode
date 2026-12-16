import Link from "next/link";
import type { ReactNode } from "react";
import JsonLd from "~/components/seo/json-ld";
import { legalUpdatedLabel } from "~/lib/seo";

const pages = [
  { href: "/privacy", id: "privacy", label: "Privacy" },
  { href: "/terms", id: "terms", label: "Terms & Conditions" },
  { href: "/refund", id: "refund", label: "Refund Policy" },
] as const;

export type LegalPageId = (typeof pages)[number]["id"];

export type LegalSection = {
  id: string;
  title: string;
  children: ReactNode;
};

export default function LegalDocument({
  current,
  title,
  lede,
  graph,
  sections,
}: {
  current: LegalPageId;
  title: string;
  lede: string;
  graph: object;
  sections: LegalSection[];
}) {
  return (
    <div className="legal-page">
      <JsonLd data={graph} />
      <div className="site-container">
        <div className="legal-bar">
          <nav className="legal-links" aria-label="Legal pages">
            {pages.map((page) => (
              <Link
                key={page.id}
                href={page.href}
                aria-current={page.id === current ? "page" : undefined}
              >
                {page.label}
              </Link>
            ))}
          </nav>
          <a className="legal-mail" href="mailto:learn@mathencode.com">
            Questions? Email us
          </a>
        </div>

        <header className="legal-hero">
          <p className="legal-kicker">Legal</p>
          <h1>{title}</h1>
          <p>{lede}</p>
          <div className="legal-meta">
            <span>
              Last updated: <b>{legalUpdatedLabel()}</b>
            </span>
            <span>Applies to mathencode.com and all MathEncode classes</span>
          </div>
        </header>

        <div className="legal-layout">
          <nav className="legal-toc" aria-label={`${title} contents`}>
            <b>On this page</b>
            {sections.map((section) => (
              <a key={section.id} href={`#${section.id}`}>
                {section.title}
              </a>
            ))}
          </nav>

          <div className="legal-doc">
            {sections.map((section, index) => (
              <section key={section.id} id={section.id}>
                <h2>
                  <i aria-hidden="true">{String(index + 1).padStart(2, "0")}</i>
                  {section.title}
                </h2>
                {section.children}
              </section>
            ))}
            <p className="legal-note">
              Questions about this page? Email{" "}
              <a href="mailto:learn@mathencode.com">learn@mathencode.com</a> or
              WhatsApp{" "}
              <a
                href="https://wa.me/918287357311"
                target="_blank"
                rel="noopener noreferrer"
              >
                +91-8287357311
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
