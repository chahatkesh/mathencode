import type { Metadata } from "next";
import LegalDocument from "~/components/features/legal-document";
import { refundGraph, refundMetadata } from "~/lib/seo";
import "~/styles/legal.css";

export const metadata: Metadata = refundMetadata;

export default function RefundPage() {
  return (
    <LegalDocument
      current="refund"
      title="Refund Policy"
      lede="When and how MathEncode refunds course fees, in plain words."
      graph={refundGraph()}
      sections={[
        {
          id: "short",
          title: "The short version",
          children: (
            <p className="legal-callout">
              <strong>Try first, pay later.</strong> The Scholarship Test,
              parent session, and demo class are free. If the course is not
              right after the first week, you get the first month back in full.
              After that, you can stop at any time and will not be charged for
              later months.
            </p>
          ),
        },
        {
          id: "first",
          title: "First month",
          children: (
            <p>
              If you cancel within{" "}
              <strong>7 days of the student’s first paid class</strong>, we
              refund the first month in full.
            </p>
          ),
        },
        {
          id: "later",
          title: "Stopping later in the course",
          children: (
            <ul>
              <li>
                Give us notice by email at least <strong>7 days before</strong>{" "}
                the next month’s payment is due, and we will not charge it.
              </li>
              <li>
                The payment for the current month is not refunded once that
                month’s classes have started.
              </li>
              <li>
                Founding pricing and any scholarship end when a student leaves
                the course, and cannot be used again later.
              </li>
            </ul>
          ),
        },
        {
          id: "missed",
          title: "Missed classes",
          children: <p>Classes the student misses are not refunded.</p>,
        },
        {
          id: "ours",
          title: "If we cancel",
          children: (
            <ul>
              <li>
                If we cancel a class, we reschedule it at a time that suits the
                batch.
              </li>
              <li>
                If we cancel a course, or cannot run it as described, we refund
                every class not yet taught.
              </li>
            </ul>
          ),
        },
        {
          id: "private",
          title: "Private (1:1) classes",
          children: (
            <ul>
              <li>
                Reschedule or cancel at least <strong>24 hours</strong> before
                the class at no cost.
              </li>
              <li>
                Classes cancelled with less notice, or missed, are counted as
                taken.
              </li>
              <li>Unused prepaid 1:1 classes are refunded when you stop.</li>
            </ul>
          ),
        },
        {
          id: "how",
          title: "How refunds are paid",
          children: (
            <ul>
              <li>
                Email{" "}
                <a href="mailto:learn@mathencode.com">learn@mathencode.com</a>{" "}
                with the student’s name and course.
              </li>
              <li>
                We confirm within 2 business days and refund to the original
                payment method within 10 business days.
              </li>
              <li>
                Bank or currency conversion fees charged by your bank are not
                refundable by us.
              </li>
            </ul>
          ),
        },
      ]}
    />
  );
}
