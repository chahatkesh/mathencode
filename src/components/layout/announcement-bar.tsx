import { ArrowRight } from "lucide-react";
import Link from "next/link";

const AnnouncementBar = ({
  href = "/diagnostic/common",
}: {
  href?: string;
}) => {
  return (
    <div className="announce-bar" role="region" aria-label="Enrollment">
      <p className="announce-line">
        <span className="announce-kicker">
          <span className="announce-kicker-dot" aria-hidden="true" />
          Enrolling now
        </span>
        <span className="announce-sep" aria-hidden="true">
          ·
        </span>
        <span className="announce-copy">
          AP Calculus AB Live Cohort Starts January 2027
        </span>
        <span className="announce-sep" aria-hidden="true">
          ·
        </span>
        <Link href={href} className="announce-cta">
          Reserve Your Seat
          <ArrowRight aria-hidden="true" size={14} strokeWidth={2.4} />
        </Link>
      </p>
    </div>
  );
};

export default AnnouncementBar;
