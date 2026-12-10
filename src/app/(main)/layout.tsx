import JsonLd from "~/components/seo/json-ld";
import "~/styles/public.css";
import "~/styles/public-home.css";
import DemoHelpButton from "~/components/layout/demo-help-button";
import Footer from "~/components/layout/footer";
import Navbar from "~/components/layout/navbar";
import { readHomeCatalog } from "~/lib/public-reads";
import {
  jsonLdGraph,
  organizationJsonLd,
  publicSiteMetadata,
  websiteJsonLd,
} from "~/lib/seo";

export const metadata = publicSiteMetadata;

export default async function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { hasCommonTest } = await readHomeCatalog();
  const scholarshipHref = hasCommonTest
    ? "/diagnostic/common"
    : "/courses#diagnostic";

  return (
    <div className="public-site">
      <JsonLd data={jsonLdGraph([organizationJsonLd(), websiteJsonLd()])} />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Navbar scholarshipHref={scholarshipHref} />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <DemoHelpButton />
    </div>
  );
}
