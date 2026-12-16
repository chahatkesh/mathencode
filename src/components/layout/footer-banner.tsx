"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const FooterBanner = ({ href }: { href: string }) => {
  const pathname = usePathname();
  if (pathname !== "/") return null;

  return (
    <div className="footer-invitation">
      <div className="site-container">
        <div className="footer-banner">
          <div className="footer-banner-copy">
            <h2>
              <span>January seats are limited.</span>
              <em>Start with the Scholarship Test.</em>
            </h2>
            <p>
              See exactly where you stand, then talk it through with us. No
              commitment.
            </p>
          </div>
          <Link href={href} className="public-button public-button--paper">
            Take the Scholarship Test
          </Link>
        </div>
      </div>
    </div>
  );
};

export default FooterBanner;
