import type { Metadata } from "next";
import Link from "next/link";
import LegalDocument from "~/components/features/legal-document";
import { termsGraph, termsMetadata } from "~/lib/seo";
import "~/styles/legal.css";

export const metadata: Metadata = termsMetadata;

export default function TermsPage() {
  return (
    <LegalDocument
      current="terms"
      title="Terms & Conditions"
      lede="The rules for using mathencode.com, taking the Scholarship Test, and joining MathEncode classes."
      graph={termsGraph()}
      sections={[
        {
          id: "agree",
          title: "Agreement",
          children: (
            <>
              <p>
                MathEncode teaches live online math classes from India. By using
                mathencode.com, taking the Scholarship Test, or joining a class,
                you agree to these Terms and to our{" "}
                <Link href="/privacy">Privacy Policy</Link> and{" "}
                <Link href="/refund">Refund Policy</Link>.
              </p>
              <p>
                If the student is under 18, a parent or guardian must agree to
                these Terms on the student’s behalf.
              </p>
            </>
          ),
        },
        {
          id: "services",
          title: "Our classes",
          children: (
            <>
              <ul>
                <li>
                  <strong>Group courses:</strong> live online classes in small
                  groups, such as AP Precalculus, AP Calculus AB, and AP
                  Calculus BC. Each course page lists its dates and topics.
                </li>
                <li>
                  <strong>Private (1:1) classes:</strong> live online classes
                  for one student, arranged by email.
                </li>
                <li>
                  <strong>
                    Free Scholarship Test, parent session, and demo class:
                  </strong>{" "}
                  free, with no obligation to enrol.
                </li>
              </ul>
              <p>
                Class times are set by batch and time zone and confirmed before
                the course starts. We may change a class time or teacher when
                needed, and will tell you in advance.
              </p>
            </>
          ),
        },
        {
          id: "test",
          title: "Scholarship Test rules",
          children: (
            <ul>
              <li>
                The test is free, timed, and online. The test page shows how
                many questions and how many minutes.
              </li>
              <li>
                One attempt per student. Extra attempts under another name or
                email will be cancelled.
              </li>
              <li>
                The student must take it alone, without help from another
                person, a website, or an AI tool.
              </li>
              <li>Results show the score.</li>
            </ul>
          ),
        },
        {
          id: "scholar",
          title: "Scholarships and offers",
          children: (
            <>
              <div className="legal-table-wrap">
                <table className="legal-table">
                  <thead>
                    <tr>
                      <th>Offer</th>
                      <th>Terms</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>25% merit scholarship</td>
                      <td>Score 85% or more</td>
                    </tr>
                    <tr>
                      <td>10% merit scholarship</td>
                      <td>Score 75–84%</td>
                    </tr>
                    <tr>
                      <td>Founding pricing</td>
                      <td>
                        For the first students who enrol in that cohort, as the
                        course page states. Kept for the full course.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <ul>
                <li>
                  A scholarship applies to the course fee of the course the test
                  was taken for, and comes off the founding price when founding
                  pricing applies.
                </li>
                <li>
                  Rewards are held for 7 days after the test. To keep them, book
                  the parent session within that time.
                </li>
                <li>
                  Scholarships and offers have no cash value, cannot be
                  transferred, and end if the student leaves the course.
                </li>
                <li>
                  We may cancel a scholarship gained by breaking the test rules.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "fees",
          title: "Fees and payment",
          children: (
            <ul>
              <li>
                Course fees are shown in US dollars. Your exact price, with any
                scholarship, is confirmed in writing in the parent session
                before you pay.
              </li>
              <li>
                A course fee is paid monthly. The first payment is due before
                the first class. Each later one is due before that month’s first
                class.
              </li>
              <li>
                Payments go through our payment service. Your bank may charge
                currency conversion fees. We do not store full card numbers.
              </li>
              <li>
                If a payment is more than 7 days late, we may pause the
                student’s classes until it is paid.
              </li>
              <li>
                Refunds follow our <Link href="/refund">Refund Policy</Link>.
              </li>
            </ul>
          ),
        },
        {
          id: "conduct",
          title: "In class",
          children: (
            <ul>
              <li>
                Students should join on time, with a working camera and
                microphone where asked, and treat others with respect.
              </li>
              <li>
                Worksheets are set after every class and are due before the next
                one.
              </li>
              <li>
                Parents may not record classes without our permission. We may
                record classes to share with enrolled students only, and will
                say so if we do.
              </li>
              <li>
                We may remove a student from a class for repeated disruption or
                unkind behaviour, after speaking with a parent.
              </li>
            </ul>
          ),
        },
        {
          id: "content",
          title: "Our materials",
          children: (
            <p>
              Worksheets, notes, tests, and videos are made by MathEncode for
              the enrolled student’s own learning. Please don’t share, sell, or
              post them publicly.
            </p>
          ),
        },
        {
          id: "scores",
          title: "No guaranteed scores",
          children: (
            <p>
              We work hard to help every student score well, and we share past
              results honestly. A student’s AP or SAT score depends on many
              things outside our control, so we cannot guarantee any particular
              score.
            </p>
          ),
        },
        {
          id: "showcase",
          title: "Results and testimonials",
          children: (
            <>
              <p>
                We like celebrating our students. If a student does well, we may
                ask a parent or guardian for permission to feature them (name,
                photo or video, school or place, score, and a short quote) on
                our website, social media, and ads.
              </p>
              <ul>
                <li>
                  We only feature a student with a parent’s or guardian’s
                  written permission.
                </li>
                <li>
                  Permission is optional and does not affect classes, fees, or
                  scholarships.
                </li>
                <li>
                  Permission can be withdrawn at any time, as our{" "}
                  <Link href="/privacy#results">Privacy Policy</Link> explains.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "ap",
          title: "AP and SAT",
          children: (
            <p>
              AP® and SAT® are trademarks of the College Board, which is not
              affiliated with, and does not endorse, MathEncode. Students
              register for and take the AP exam through their school or an
              authorised test centre. Our courses prepare them for it.
            </p>
          ),
        },
        {
          id: "liability",
          title: "Our responsibility",
          children: (
            <p>
              We provide our classes with reasonable care and skill. As far as
              the law allows, our total responsibility to you for any claim is
              limited to the fees you paid us for the course concerned. We are
              not responsible for problems caused by your internet connection or
              device.
            </p>
          ),
        },
        {
          id: "law",
          title: "Changes and governing law",
          children: (
            <>
              <p>
                We may update these Terms. The date at the top shows the latest
                version. Changes do not affect a course you have already paid
                for.
              </p>
              <p>
                These Terms are governed by the laws of India. We would always
                rather sort things out by talking first. Email us.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
