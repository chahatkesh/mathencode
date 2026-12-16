import type { Metadata } from "next";
import LegalDocument from "~/components/features/legal-document";
import { privacyGraph, privacyMetadata } from "~/lib/seo";
import "~/styles/legal.css";

export const metadata: Metadata = privacyMetadata;

export default function PrivacyPage() {
  return (
    <LegalDocument
      current="privacy"
      title="Privacy Policy"
      lede="How MathEncode collects, uses, and protects information about students and parents."
      graph={privacyGraph()}
      sections={[
        {
          id: "who",
          title: "Who we are",
          children: (
            <>
              <p>
                MathEncode teaches live online math classes and runs the free
                Scholarship Test. We are based in India. In this policy,
                “MathEncode”, “we”, and “us” mean that teaching service.
              </p>
              <p>
                This policy explains what personal information we collect, why,
                and the choices you have. It covers parents, guardians, and
                students who use mathencode.com or join a class.
              </p>
            </>
          ),
        },
        {
          id: "collect",
          title: "What we collect",
          children: (
            <div className="legal-table-wrap">
              <table className="legal-table">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>What we collect</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Scholarship Test registration</td>
                    <td>
                      Student name and country. Parent or guardian email and
                      phone or WhatsApp number. A confirmation that a parent or
                      guardian agrees, or that the student has their permission.
                    </td>
                  </tr>
                  <tr>
                    <td>Taking the test</td>
                    <td>
                      Answers, score, and time spent. While the test is open,
                      answers stay in that browser until you submit or leave the
                      page.
                    </td>
                  </tr>
                  <tr>
                    <td>Booking a demo or parent call</td>
                    <td>Name, email, phone, and any note you add.</td>
                  </tr>
                  <tr>
                    <td>Private (1:1) class request</td>
                    <td>
                      Name, email, mobile number, country, what you want to
                      learn, and what you are hoping for.
                    </td>
                  </tr>
                  <tr>
                    <td>Enrolling and paying</td>
                    <td>
                      Student and parent details needed to place the class, the
                      course, and payment status. Card details are handled by
                      the payment service. We never see or store full card
                      numbers.
                    </td>
                  </tr>
                  <tr>
                    <td>In class</td>
                    <td>
                      Attendance, worksheets submitted, marks, and teacher notes
                      on progress.
                    </td>
                  </tr>
                  <tr>
                    <td>Job applications</td>
                    <td>
                      Name, email, phone, the subject you teach, and the note
                      you write.
                    </td>
                  </tr>
                  <tr>
                    <td>Using the website</td>
                    <td>
                      Basic technical data needed to run the site, such as
                      browser type. We do not use advertising cookies.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          ),
        },
        {
          id: "use",
          title: "How we use it",
          children: (
            <>
              <ul>
                <li>
                  To run the Scholarship Test, score it, and share the result
                </li>
                <li>To decide scholarships and other rewards</li>
                <li>
                  To arrange parent sessions, demo classes, and class times
                </li>
                <li>
                  To teach: track attendance, worksheets, and progress, and hold
                  parent meetings
                </li>
                <li>To take payments and send receipts</li>
                <li>To reply to your messages and send class updates</li>
                <li>To review a tutor application</li>
                <li>To keep the test fair and the site secure</li>
              </ul>
              <p>
                We do not sell personal information, and we do not use it for
                advertising.
              </p>
            </>
          ),
        },
        {
          id: "students",
          title: "Students and children",
          children: (
            <>
              <p>
                Most of our students are under 18. We ask a parent or guardian
                to register, or to give permission, before a student takes the
                test or joins a class. The Scholarship Test form asks the person
                filling it in to confirm this.
              </p>
              <p>
                We do not knowingly collect personal information from children
                under 13 without consent from a parent or guardian. If you
                believe a child under 13 has given us information without that
                consent, email us and we will delete it.
              </p>
              <p>
                A parent or guardian can ask to see, correct, or delete their
                child’s information at any time.
              </p>
            </>
          ),
        },
        {
          id: "results",
          title: "Student results and testimonials",
          children: (
            <>
              <p>
                With a parent’s or guardian’s{" "}
                <strong>written permission</strong>, we may show a student’s
                results on our website, social media, and ads. This can include:
              </p>
              <ul>
                <li>
                  first name and last initial, or full name if the parent
                  chooses
                </li>
                <li>a photo or short video</li>
                <li>grade, school, or place</li>
                <li>exam and score, for example AP Calculus AB, 5</li>
                <li>a short quote from the student or parent</li>
              </ul>
              <p>
                We ask for this permission separately. Saying no does not affect
                the student’s classes. A parent can withdraw permission at any
                time by emailing us. We will remove the student from our website
                within 7 days, and from future posts and ads.
              </p>
            </>
          ),
        },
        {
          id: "share",
          title: "Who we share it with",
          children: (
            <>
              <p>
                We share information only with services that help us run
                MathEncode, and only what they need:
              </p>
              <ul>
                <li>
                  The companies that host the website and store the database
                </li>
                <li>The payment service, when you pay</li>
                <li>Email</li>
                <li>The video service used for live classes</li>
                <li>WhatsApp, if you choose to contact us there</li>
              </ul>
              <p>
                People at MathEncode who schedule classes, review tests, or read
                applications can see the details they need for that work.
              </p>
              <p>
                We may also share information if the law requires it, or to
                protect the safety of a student.
              </p>
            </>
          ),
        },
        {
          id: "where",
          title: "Where your data is stored",
          children: (
            <p>
              We are based in India, and our service providers may store data in
              India, the United States, or other countries. Wherever it is
              stored, we protect it as this policy describes.
            </p>
          ),
        },
        {
          id: "keep",
          title: "How long we keep it",
          children: (
            <div className="legal-table-wrap">
              <table className="legal-table">
                <thead>
                  <tr>
                    <th>Information</th>
                    <th>Kept for</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      Test results, demo requests, private-class requests, and
                      applications
                    </td>
                    <td>
                      As long as we need them to respond, teach, and keep a
                      record of that request. You can ask us to delete them.
                    </td>
                  </tr>
                  <tr>
                    <td>Records of enrolled students</td>
                    <td>
                      As long as we need them to teach the course and keep a
                      record of it
                    </td>
                  </tr>
                  <tr>
                    <td>Payment records</td>
                    <td>As long as tax law requires</td>
                  </tr>
                </tbody>
              </table>
            </div>
          ),
        },
        {
          id: "rights",
          title: "Your choices and rights",
          children: (
            <>
              <ul>
                <li>
                  <strong>See</strong> the information we hold about you or your
                  child
                </li>
                <li>
                  <strong>Correct</strong> anything that is wrong
                </li>
                <li>
                  <strong>Delete</strong> your information, unless we must keep
                  it by law (for example, payment records)
                </li>
                <li>
                  <strong>Stop</strong> non-essential messages at any time
                </li>
              </ul>
              <p>
                Email{" "}
                <a href="mailto:learn@mathencode.com">learn@mathencode.com</a>{" "}
                and we will reply within 30 days.
              </p>
            </>
          ),
        },
        {
          id: "security",
          title: "How we protect it",
          children: (
            <p>
              Access to student records is limited to MathEncode staff who need
              it. Data is sent over encrypted connections (HTTPS). No system is
              perfectly secure. If a breach affects your information, we will
              tell you promptly.
            </p>
          ),
        },
        {
          id: "cookies",
          title: "Cookies",
          children: (
            <p>
              We use only what the site needs to work. People who sign in to the
              admin area get a session cookie so they stay signed in. Test
              answers are saved in your browser until you submit, so a refresh
              does not lose them. We do not use advertising or tracking cookies.
            </p>
          ),
        },
        {
          id: "changes",
          title: "Changes to this policy",
          children: (
            <p>
              If we change this policy, we will update the date at the top. If a
              change is significant, we will email registered parents.
            </p>
          ),
        },
      ]}
    />
  );
}
