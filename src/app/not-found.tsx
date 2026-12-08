import type { Metadata } from "next";
import NotFoundContent from "~/components/features/not-found-content";
import DemoHelpButton from "~/components/layout/demo-help-button";
import Footer from "~/components/layout/footer";
import Navbar from "~/components/layout/navbar";
import "~/styles/public.css";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That page is not part of MathEncode.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="public-site">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <NotFoundContent />
      </main>
      <Footer />
      <DemoHelpButton />
    </div>
  );
}
