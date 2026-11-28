# MathEncode — Website Content, Brand & UX Audit

**Product-team review • 20 November 2026 • Recommendations, not release copy approvals.** Scope: the public English-language site. No production submissions, test attempts, private records, or site changes were needed. Prices, outcomes and future offerings are not inferred from marketing copy.

## 1. Executive Summary

MathEncode already has a stronger story than its homepage tells. A visitor can inspect the actual topics in a live Algebra class, compare Calculus AB with BC, try a timed diagnostic, or ask for individual teaching. Yet the first screen explains the AP scoring scale before it explains why a student might want to work through a problem with a teacher. Even the Algebra and privacy pages end with an invitation to find an AP course.

| Decision | Why now | Acceptance test |
|---|---|---|
| **P0: Withdraw unverified outcome figures from public copy pending evidence.** | The site presents them as facts; the [source of the figures](./src/data/public-facts.ts) explicitly calls them stand-ins. | No placeholder presented as evidence on any surface. Retain genuine, consented stories in students’ own words. |
| **P0: Verify which exam sitting the AB cohort serves.** | The live card says May 19, 2027; College Board lists May 10 for the regular 2027 AP Calculus AB exam. A later course can be legitimate, but cannot prepare a student for an exam already past. | Confirm date and intended sitting; distinguish cohort start from target exam before promoting the class. |
| **P1: Lead with how math is taught. Name exams at the course level.** | The live catalog already contains Algebra as well as AP subjects, but no listed SAT Math course. | A new visitor can describe the class format and identify what is actually open without reading the footer. |
| **P1: Tell people what their next click commits them to.** | A demo is requested, not booked; private classes are an inquiry, not a subscription; the diagnostic has time and device rules. | Visitors can distinguish browsing, starting an assessment and sharing contact information. |

**Method and limits.** Reconciled live sitemap, navigation, footer, in-page links and public app routes; fetched all 15 listed pages (HTTP 200); inspected representative layouts in a browser and read source for conditional states. The current checkout includes changes not necessarily deployed. Exact catalog, dates, counts and search snippets are snapshots. No analytics, interviews, checkout observations, ranking data or learning-outcome study. In this report **observed** means live or explicitly identified source behavior; **research** is attributed; **likely impact** is a hypothesis; **proposed** is editorial judgment. Priorities: P0 before release / urgent on live site; P1 high; P2 useful; P3 optional.

## 2. Understanding MathEncode

- **What a visitor can do today:** browse four live-listed course pages, see topic lists and start dates, request a free demo, take a general or subject diagnostic, or inquire about one-to-one classes. There is a separate tutor application. There is no public student subscription checkout in this journey.
- **What is valuable:** a student choosing AB or BC can compare actual mathematics, not just marketing levels. Someone who knows the chapter they need help with need not know a course name to request private help.
- **What is not established:** SAT availability, guaranteed placement, score increases, instant booking, a self-paced content library, unlimited practice or an ongoing progress dashboard. Do not sell these by implication.
- **Editorial boundary:** “math” describes the brand; “AP Calculus AB” describes an offer; “small group” describes a format; “free” describes a specific demo or diagnostic. These are not interchangeable.

## 3. Current Brand Positioning

The observed sequence is AP preparation → AP scoring → AP courses → diagnostic → about → proof → demo. It reads like an exam specialist and gives AP families a quick recognition cue. Keep that specificity on AP pages. But Algebra is displayed under an AP heading, the illustrated path ends at an AP score, and the private offer is broader than its shared footer. An SAT student could reasonably infer either “not for me” or, after a careless rebrand, “SAT courses exist.” Neither is a good substitute for visible availability.

The strongest existing line is the explanation that class starts with the ideas, then moves to exam questions. It describes an experience, not a hoped-for outcome. Move that idea up; move the AP credit explanation down to the relevant subject pages.

## 4. Recommended Brand Positioning

**Positioning:** MathEncode is live math teaching for students who want to understand a topic and use it to solve problems. Students can learn in a small group or ask for one-to-one help with a school topic or exam.

| Messaging pillar | Show it with | Boundary |
|---|---|---|
| Understand the idea | Name a real topic: how a derivative describes change. | Don't claim mastery or effortless learning. |
| Work through problems with a teacher | Explain the live small-group format; distinguish private help. | Don't promise individual plans in every group. |
| Find a sensible starting point | Offer the syllabus to confident students and the diagnostic to undecided ones. | A recommendation is not an admission decision or a prediction. |
| Know what is available | Show the subject, format and verified next date together. | Mention SAT as an available option only after there is a confirmed offer and destination. |

**Footer description:** “Live online math classes in small groups, with one-to-one help for students working on a specific topic or test.” **Metadata description:** “Explore live online math classes in Algebra and AP math. Compare topics, try a free diagnostic or ask about one-to-one teaching.” Refresh subject examples when the catalog changes.

## 5. Tagline & Hero Messaging Exploration

| Shortlist | Meaning and strength | Limitation and long-term fit |
|---|---|---|
| **Find the why in math.** | Names what a student wants when they can follow the steps but not explain them. Short enough for a footer or brand sign-off. | Not a description of the service by itself. Pair with live teaching; works for school math, SAT and AP. Recommended. |
| Math, worked through together. | Emphasizes the teacher and the act of solving; warmer for a hesitant student. | Could mean peer study. Good for demo invitations, less distinctive as the main line. |
| Start with the idea. | Makes a teaching sequence easy to remember. | Doesn't identify math on its own. Strong as a class-panel heading, weak outside the site. |

**Recommended first screen** (not three competing slogans):

- Eyebrow: **Live online math classes**
- H1: **Understand the math. Then put it to work.**
- Lead: **Work through ideas with a teacher in a small group, then use them to solve problems. Explore Algebra and AP math classes to see what fits.**
- Primary: **Explore math courses** → `/courses`. Secondary when the general diagnostic is available: **Try the free diagnostic** → introduction, not a running timer. If only course diagnostics exist, use **See diagnostic options**. If none exist, use **Ask about a free demo**.

Two other hero directions were considered: **“Work through math with a teacher.”** Format-led and immediately clear to parents, but says less about moving from understanding to practice. **“What are you working on in math?”** A welcoming, topic-led opening for the private-class form, but the homepage can't answer it interactively. The recommended H1 describes the class without suggesting an unavailable tool.

Use the tagline as a sign-off, not another line above the H1. Test recall of the teaching idea, not just preference for a phrase. Future SAT launch should change a catalog example, not this headline.

## 6. Competitor Research & Benchmarking

Official pages reviewed on the audit date; regional variants, campaigns and counts change. Lead messages below are paraphrases, not reusable competitor copy. These are messaging observations, not conversion evidence.

| Brand / source | Positioning and lead message | CTA strategy and style | What to borrow; what not to borrow |
|---|---|---|---|
| [Khan Academy](https://blog.khanacademy.org/introducing-khan-academys-expanded-digital-sat-reading-writing-course/) | Free SAT practice described through named skills and difficulty levels. Source is a Reading & Writing course launch, not its homepage or a math offer. | Direct invitation to explore a free course; explains what has been added. | Name what the student practices and what is free. Don't imply MathEncode has a free course library. |
| [Brilliant](https://brilliant.org/) | Visual tutoring for math/coding; describes how the tutor guides a learner rather than simply answering. | Distinct learner vs parent/teacher entry; demonstrative language. | Explain a teaching interaction. Two audiences do not need two funnels if they can use one form. |
| [IXL](https://www.ixl.com/) | Personalized learning, with browsable class/skill choices beneath the broad proposition. India edition served. | Membership CTA plus low-commitment subject navigation. | Let the student recognize a topic before sharing details. Usage counts do not establish attainment. |
| [Mathnasium](https://www.mathnasium.com/) | Math specialists for children catching up or moving ahead; speaks to parents’ immediate concern. | Local center lookup then free assessment; parent accounts add context. | Describe what the assessment helps decide. Don't import a center-based service model or promise a personalized plan. |
| [The Princeton Review](https://www.princetonreview.com/college/sat-test-prep) | SAT score-oriented offer with strategy and support. | Course search plus free test/info routes; conditional guarantees. | Serve decisive and undecided learners separately. Don't borrow score guarantees. |
| [Kaplan](https://www.kaptest.com/sat) | SAT programs distinguished by delivery and concrete inclusions. | Repeated course-card detail actions; plan facts sit near the choice. | Compare format, time and content, not adjectives. Use a subject-specific accessible link name. |
| [UWorld](https://collegeprep.uworld.com/sat/) | Exam-like questions plus explanations of the reasoning. | Explore products or start a trial; reviews and reported outcomes support the sales pitch. | Demonstrate the reasoning in a real course example with permission. Don't present self-report as a measured gain or call a demo a trial. |
| [College Board](https://satsuite.collegeboard.org/sat/practice-preparation) | Official practice organized by task, not a blanket promise to improve. | Practice, plan, review; [Bluebook](https://bluebook.collegeboard.org/students/practice) distinguishes a preview from a timed test. | Label the commitment before a student starts. MathEncode’s diagnostic is neither an official mock exam nor a predicted exam score. |

**Research → decision.** [Nielsen Norman Group’s link-scanning research](https://www.nngroup.com/articles/first-2-words-a-signal-for-scanning/) supports starting links with words that distinguish the destinations. Apply it to “Compare courses”, “Try the diagnostic” and “Request a demo”; it does not prove this change increases bookings. In [one parent discussion](https://talk.collegeconfidential.com/t/is-the-practice-sat-test-bluebook-accurate/3668724), the question after a practice score was how much to trust it and what to do next. Treat that as a question for MathEncode usability sessions, not evidence about the prevalence of anxiety among its users.

**Competitive choice:** large platforms can sell scale or a test bank. MathEncode can show something smaller and easier to verify: the topics in this class, the role of a live teacher, and a way to try the format before deciding.

## 7. Target Audience Analysis

| Reader | Decision in their words | Evidence to put beside the decision | Wrong inference to prevent |
|---|---|---|---|
| SAT Math student | “Is there a class for my test?” | A truthful list of open courses; if not listed, a low-pressure way to ask about help. | Algebra is not a complete SAT prep course. Do not use an SAT enrollment CTA today. |
| AP student | “Is this my course, and will we cover what I need?” | Exact subject name, AB vs BC distinction, syllabus, next cohort date, subject-specific check. | AP Math is not a single exam; a general test and a subject check serve different decisions. |
| Parent or guardian | “Who teaches, how will class work, what does it cost, and who will contact us?” | Live format, a sample of the topics, verified teacher context, fee information when available, contact and privacy links before submission. | Requesting a demo does not reserve a place or commit the family to fees. |
| Prospective private-class family | “Can a teacher help with this chapter, at our pace?” | One teacher/one student, a concrete example, next step by email and clear fee/availability process. | Private is not a paid unlock for the diagnostic or an upgraded website account. |
| Tutor applicant | “Are my subjects and availability a match?” | Current role, remote delivery, required subjects, expectations and selection process if confirmed. | Flexible does not necessarily mean any time zone or any teaching load. |

## 8. User Journey Analysis

| Stage | Observed cue → likely friction | Proposed next step | Validation task, not a prediction |
|---|---|---|---|
| Discovery | AP-specific home/search title even for an Algebra visitor → dismisses site before browsing. | Brand-level home title; exact course title for subject search. | From a home/search entry, ask a learner what is taught and in what format. |
| Understanding | A scoring strip and score illustration compete with the description of live teaching. | Show the class sequence; move scoring and credit caveat to AP pages. | After five seconds, can visitors tell teacher-led from self-paced? |
| Exploration | All courses sit beneath an AP label; on mobile the second card begins about one viewport down. | Plain category cues and short subject comparison before the list. | Find Algebra, then identify what BC adds to AB, without opening every card. |
| Evaluation | Course topics are concrete, but confirmed costs, timing and fit are not consistently visible. | Keep syllabi; add verified prerequisites, time zone, fees or an explicit way to ask. | Ask a parent to explain what they know and what they still need before a demo. |
| Action | “Book” submits a contact request; a timed assessment asks for identifying details. | “Request a free demo”; disclose the test commitment before collecting details. | Can users predict the next screen, reply channel and whether anything has been booked? |

## 9. UX & Conversion Findings

**Rendered inspection.** Compared live homepage, catalog, Algebra detail, private classes, careers, tutor role, common diagnostic intro and privacy at 1440 × 900 and 390 × 844 CSS pixels. Sampled all eight route layouts without starting tests or sending forms. No document-level horizontal overflow in these samples; this is not accessibility certification. The homepage screenshot shows a cream background, an orange-underlined promise, two distinct buttons, a white numbered teaching panel and a dark score strip. These already guide the eye: use their emphasis for teaching rather than scores.

| Current visual / copy | Mismatch and proposed adjustment | Visual change needed? |
|---|---|---|
| Home hero and large score pips; “Inside a live class” | College credit rules aren't an activity in class. Use the panel for an idea → worked problem → practice sequence. | Keep panel and number hierarchy. Relocate pips to AP context, not merely relabel them for all exams. |
| Illustrated “Find / Learn / Score” path ends at an AP score of 5 | The graphic implies one endpoint and potentially an expected result. Use “Choose / Learn / Practice.” | Keep diagnostic and class scenes. Remove the score-5 artwork here or confine it to a clearly labeled AP explanation. |
| Catalog cards start side by side at desktop y≈338; mobile cards one and two begin at y≈319 and 815 | Treating the second card as a comparison aid assumes both are visible. Put one differentiating sentence on each card, first. | Retain cards and topic illustrations; don't solve a copy problem with a carousel. |
| Private hero teacher illustration and repeated 1:1 labels | The image explains the ratio already; the text can answer why private rather than group. | Keep art. Spend the lead on choosing a topic and asking about cost/availability. |
| Careers role card far down the mobile page; “Explore open roles” appears earlier | A user who came for a job has to pass recruiting copy to identify the one vacancy. | Keep the anchor; rename it “View Math Tutor role” when only one is open. |
| Test intro has a decorative motivational line; desktop full-screen action, mobile start action | The salient information is what happens if the student leaves or runs out of time. | Keep distinct device controls; replace decorative copy with time, result and exit guidance. |

**Action hierarchy:** one primary task per context: browse on home, choose on catalog, inquire on private, apply on role, read policy on privacy. Avoid a floating demo and promotional footer stealing attention during a test, application or policy review. Keep mobile actions short; don't confuse visible order with actual conversion. Improve the label before changing color or position.

## 10. Complete Public Website Page Inventory

**15 distinct live content URLs, across eight page patterns.** All 15 were fetched and reviewed, not extrapolated from a route count. The general diagnostic is an instance of the diagnostic route, not a ninth pattern. The sitemap and links agreed on the following concrete destinations as of review; future data-driven slugs can change this count.

| Live URL (relative to [production](https://www.mathencode.com)) | Purpose / audit location |
|---|---|
| `/` | Brand, about, stories, demo • §11 |
| `/courses` | Group course selection, private alternative, diagnostic entry • §12 |
| `/premium` | One-to-one inquiry • §13 |
| `/career` | Job listing • §14 |
| `/career/math-tutor` | Role details and inline application • §16 |
| `/privacy` | Policy • §15 |
| `/course/algebra` | Foundation syllabus • §16 |
| `/course/ap-precalculus` | Functions and precalculus syllabus • §16 |
| `/course/ap-calculus-ab` | AB syllabus • §16 |
| `/course/ap-calculus-bc` | BC syllabus • §16 |
| `/diagnostic/common` | Cross-course starting point • §16 |
| `/diagnostic/algebra` | Algebra check • §16 |
| `/diagnostic/ap-precalculus` | Precalculus check • §16 |
| `/diagnostic/ap-calculus-ab` | AB check • §16 |
| `/diagnostic/ap-calculus-bc` | BC check • §16 |

**Not extra pages:** about, how-it-works, student stories, demo/contact, private request and tutor application are anchors/forms or dialogs. Quiz registration, timed questions and results are states at the same URL. No standalone public About, Contact, FAQ, SAT landing page, student login or checkout was found in the reviewed surface. Email and WhatsApp are external handoffs. Error/404 states are audited below, not counted as indexed destinations. Sitemap, robots, manifest and share images are resources; admin sign-in and authenticated pages/API handlers are out of scope.

## 11. Homepage Content Audit

**Current state:** persuades students and families to explore courses, try a diagnostic or request a demo. The catalog, form and student voices are valuable. The main problems are the narrow umbrella, repeated pathways and insufficiently supported proof. Preserve the structure where it earns its place:

| Element / existing | Proposed replacement or action | Reason / priority |
|---|---|---|
| “AP exam preparation”; “Prepare for AP Math with a clear plan.” | Use §5 hero block verbatim. Keep course discovery primary. | Names teaching method without implying every student is taking AP. P1 |
| “From the lesson to the score”; course content/guided work/exam practice | **Inside a math class** · **Start with an idea** — “Learn what the topic means.” **Work through a problem** — “See how to use the idea with a teacher.” **Try it in practice** — “Apply it to questions from your course.” | One concrete sequence; no implied score outcome. P1 |
| Fact strip: Live / Small / Free / Practice; “AP-style questions” | Condense to “Live online teaching · Small groups · Course-specific practice”. Mention the free test only when available. | Avoid repeating both the hero and AP panel. P2 |
| “Explore AP Math courses.” above Algebra as well as AP | **Find your math course.** “Compare the topics and start dates for our small-group classes.” Link **See all courses**. | The card labels do the subject-specific work. P1 |
| “Not sure which course is right for you?” | Keep the question. “The general diagnostic covers topics from Algebra through AP Calculus BC. Use your result as a starting point.” **See the diagnostic**. Only for a published general test. | Names scope before a timed commitment; not a SAT placement tool. P1 |
| “About MathEncode.”; Find/Learn/Score | **How classes work.** “Choose a course by its topics, or try the diagnostic if you're unsure. Meet your teacher online in a small group and practice problems from your course.” Replace the illustrated captions with **Choose a starting point / Learn with a teacher / Put the idea to work**. | Explains the sequence once; no suggestion that a diagnostic is compulsory. P1 |
| “In numbers.” including 120+, 6 years, 45 and 88% | Remove the four stand-ins pending substantiation. No substitute number. If a verified active-course count remains, put it above the catalog, not among outcomes. | A live count and a claim about student success are different kinds of proof. P0 |
| “Students, in their own words.” with videos/notes; nav “Success Stories” | Keep the heading and original accounts. Nav: **Student stories**. Caption only verified subject/context; provide transcripts or captions with permission. | Honest first-person evidence is stronger than an implied representative result. P1 consent; P2 labels. |
| “Book a free demo”; “Tell us where to start.” | **Request a free demo.** “Tell us what you're studying. It's fine if you haven't chosen a course. We'll email you to arrange a time.” Form heading **Your contact details**; button **Request a free demo**. Success: **Request received. We'll email you to arrange a time.** | Current form already confirms email; set that expectation before submission. P1 |
| Shared AP footer invitation after the demo form | On home remove the duplicate sales banner. Elsewhere when relevant: **Want to try a live class?** “Request a free demo before choosing a course.” Use §4 footer description. | A single closing action beats two consecutive invitations. P2 |

**FAQ:** no standalone FAQ or homepage FAQ block was found. Don't add an accordion to make the homepage look complete. Answer real questions where decisions happen: **“Do I need to choose a course before requesting a demo? No. Tell us the topic or exam you're considering.”** at the form; **“How is a private class different? You work one-to-one with a teacher instead of joining a group course.”** by the private alternative. Collect recurring questions before adding a separate page.

**Navigation and dynamic notices:** Use **Courses / Private classes / How classes work / Student stories / Careers**; logo can carry Home if tested. Keep About anchor if still useful. Checkout includes an optional dismissible upcoming-course strip: “Next up” should describe only real dated courses. Don't count it as a permanent feature of the observed live first screen. Give course name and date precedence over urgency language.

## 12. Courses Page Content Audit

**Current / audience:** `/courses` serves both the student who knows their exam and the family comparing options. It distinguishes AP courses and a foundation course, lists topics and start dates, and includes a private-class card and a diagnostic prompt. This is good information architecture underneath an inaccurate live heading (“Explore AP Math courses.”). Keep the full-card links, precise course names and visible topic descriptions. Don't make students take a test before browsing.

| Decision | Existing → proposed copy | Reason / implementation |
|---|---|---|
| Category and introduction • P1 | **Explore math courses.** “Choose a live small-group class by the topics you want to study. Compare AP exam courses and Algebra below.” | A heading true of every card; use a catalog-driven list if the mix changes. For today's four courses, clear labels beat a complex filter. |
| Subject comparison • P1 | **Choosing between AB and BC?** “Both cover derivatives and integrals. BC also covers topics such as polar curves and infinite series.” Link each subject name to its page. | Lets a mobile visitor compare without opening two similar-looking pages. Don't prescribe an exam or placement. |
| Foundation label • P2 | Keep **Algebra**; add **Foundation course**. “Study equations, graphs and functions before moving into later math courses.” | Names a purpose, not a remedial label or a claim that Algebra is SAT preparation. |
| Private card • P1 | “Private / One student” → **Prefer a private class?** “Ask about working one-to-one on a school topic or test.” **Explore private classes**. | A format alternative, not another course with a syllabus and start date. |
| Diagnostic decision • P1 | **Not sure where to start?** “Try the general diagnostic to check what you know across several courses. If you've already chosen a subject, look for its diagnostic on the course page.” | Use this only when those paths are available. Link to the general intro; never imply a test is required to request a demo. |
| Dates • P0 for AB; P1 elsewhere | Label dates **Cohort starts** rather than just **Starts**. Add the intended exam sitting only when confirmed. | The live AB card’s May 19, 2027 start is after the [regular May 10 exam](https://apstudents.collegeboard.org/courses/ap-calculus-ab). Do not silently change the date or infer a later sitting. |

**SAT intent:** no verified public SAT course. If families are asking, use a factual response where they compare options: **“No SAT Math group course is currently listed. You can ask about private help with a specific topic.”** Do not promise the team teaches SAT on request. When an actual offer opens, give it a distinct SAT Math label, syllabus, format and destination rather than relabeling Algebra.

## 13. Premium Page Content Audit

**Current / audience:** `/premium` says “A class for one student.” It explains the teacher-to-student ratio, gives school/topic/pace examples, and ends in a contact form. This is an inquiry for a service, not an upgrade screen. The body is clearer than the navigation. Repeating the ratio and the invitation to write adds length while the key parent questions—fee and availability—remain open.

| Element | Existing → proposed | Reason / priority |
|---|---|---|
| Nav, H1 and lead | “Premium” → **Private classes**. H1 **One-to-one math classes**. “Work with a teacher on a topic from school or a test you're preparing for. Tell us what you'd like to cover, and we'll reply by email.” | States the service before the sales conversation. Keep `/premium`; no URL migration needed for this change. P1 |
| Main action and alternative | “Tell us what you need” → **Ask about private classes**; “Explore courses” → **Compare group courses**. | Describes destination and offer. Keep the teacher illustration; shorten the ratio strip. P1 |
| Fit examples | “Made for this student.” → **When a private class makes sense**. “A chapter you want to revisit. A test you want to practice for. A topic you'd like more time to understand.” | Concrete choices without promises of accelerated progress. Merge duplicate descriptions of pace. P2 |
| Terms and fees | Near CTA: **“There’s no payment on this page. Ask about fees and available times before deciding.”** | “Nothing to pay on this page” alone can sound like free tuition. Show a verified rate/range, currency, unit and cancellation terms here if available. Don't invent a rate or a subscription comparison. P1 |
| Process | “You write / We reply / Class starts” → **Send a request / Hear back by email / Decide whether to arrange a class**. | Last step should preserve the family's choice. P1 |
| Form / receipt | “About the student” → **Your contact details and the topic**. “What should be different?” → **What would you like to be able to do?** Button **Send private-class request**. Receipt **“Request received. We'll email you about the topic you shared.”** | Parent can write on behalf of a child without guessing whose name belongs in contact fields. Link privacy where details are entered. P1 |

**What is free vs paid:** browsing, the free diagnostic and free demo are entry points, not a free membership tier. Group courses and private teaching are service formats; verify actual tuition, what's included and whether the demo applies to private teaching. Do not put a private demo in the comparison without confirmation.

## 14. Career Page Content Audit

**Current / audience:** `/career` opens with “Teach AP Math with us.” and a remote/flexible Math Tutor card. The intro also says algebra through calculus. A candidate learns the subjects but gets multiple versions of the same mission before the only opening, especially on a phone. Keep the role count and visible remote status. Use the list to orient and the detail page to qualify.

| Element | Proposed copy | Why / priority |
|---|---|---|
| H1 and lead | **Teach math in a small group.** “MathEncode runs live online classes from Algebra through AP Calculus. We’re looking for tutors who can explain an idea and help students use it in a problem.” | Describes the work and a real educational purpose rather than generic culture. P1 |
| Opening | **Open teaching roles** → **Math Tutor · Remote**. “Teach live online math classes in a small group.” **View role and apply**. | A single decision, no duplicate AP pitch. Show available subjects only if the hiring team confirms they are vacancies. P1 |
| No current openings (conditional) | **No teaching roles are open right now.** “Check this page for future openings.” | Don't show an application or imply a monitored talent pool if none exists. P2 |

Keep the current application on the job detail, not the listing. Don't invent a hiring inbox, application deadline, team size or response time. Separate the student demo invitation from recruiting.

## 15. Privacy Policy Content Audit

**Current / audience:** `/privacy` addresses families, students and applicants. The dated page has an in-page contents list and short sections on information provided, device storage, uses, access, retention, students and contact. It explicitly mentions diagnostic answers, score and time, as well as third-party communication. Preserve this useful specificity, revision date, contact path and anchor navigation.

| Editorial recommendation | Suggested text / reason | Priority |
|---|---|---|
| Remove AP-only business description; keep substance intact. | **Privacy Policy**. Intro: “This page explains what happens to the information you share when you request a class, take a diagnostic or apply to teach.” | P2 |
| Help a parent find the right section. | Keep “On this page”. Suggested labels: **What you share / What stays on your device / How we use your information / Who can access it / How long we keep it / Information about students / Contact us**. | P2 |
| Use the service name users saw before arriving. | Replace editorial references to “mentorship” with **private-class request** once confirmed to describe the same processing. Place **How we use your information** links beside contact forms and test registration. | P1 |

**Requires product, privacy and legal review—not replacement legal clauses.** Map each submitted field, purpose, processor, retention period, deletion workflow, parental involvement and recipient to the real operation. Verify local device storage across diagnostic and announcement states; admin sessions vs public tracking; and the accuracy of the no-analytics/no-advertising statement across deployments. Determine whether notice/consent is needed before collecting student contact data in relevant jurisdictions. Review publication rights for student names, grades, locations, videos and testimonials separately from permission to take a test. A link to a policy does not itself establish consent. Do not promise deletion deadlines, legal rights, age thresholds or regulatory compliance without counsel. P0 for inaccurate material statements or unapproved use; P1 for verified point-of-collection notices.

## 16. Additional Public Pages Audit

### Course details: four separately reviewed pages

**Current / intended use:** each course has a recognisable subject H1, an outline, group format, date, demo action and diagnostic path where available. These pages are strong search entry points. They answer “what topics?” better than “what will I work on?” Keep the unit lists; add one plain-English sentence that distinguishes the class. Do not invent prerequisites, certification, course duration, fees or exam alignment.

| URL / current emphasis | Proposed lead beneath existing course-name H1 | Reason and next action |
|---|---|---|
| `/course/algebra` — equations and functions; eight topics through scatter plots and models | **Work with equations, graphs and functions. Study how linear, quadratic and exponential models describe different patterns.** | P1. Fits the actual outline; no AP score or SAT framing. **Try the Algebra diagnostic** or **Request a free demo**. |
| `/course/ap-precalculus` — functions and trigonometry; four units | **Explore how polynomial, exponential and trigonometric functions behave. Work with equations and graphs in a live AP Precalculus class.** | P1. Distinguish the broader course from tested material; have academic staff verify coverage against [College Board](https://apstudents.collegeboard.org/courses/ap-precalculus). **Try the AP Precalculus diagnostic**. |
| `/course/ap-calculus-ab` — limits, derivatives and integrals; eight units | **Use limits to study change, derivatives to describe rates, and integrals to measure accumulation. Practice applying these ideas in AP Calculus AB problems.** | P0 verify date/sitting; P1 copy. Link **Compare AP Calculus BC** for students choosing between courses. |
| `/course/ap-calculus-bc` — AB plus series, parametric and polar work; ten units | **Study the calculus covered in AB, then go further with polar curves, parametric equations and infinite series.** | P1. A concrete distinction, not “harder math.” Cross-link **Compare AP Calculus AB**; [official course scope](https://apstudents.collegeboard.org/courses/ap-calculus-bc). |

For all four: “At a glance” should contain verified format, next cohort date (not exam date), and schedule/time zone, price and assumed knowledge if available. If logistics are not published, **“Ask about class times and fees when you request a demo.”** Put this by the request button. Keep **All courses** as the escape route. Show a subject-test button only for a published test or label the general fallback accurately.

### Tutor detail and application: `/career/math-tutor`

**Current:** remote Math Tutor; sections on the work, setup, pay, hours, support and incentives, then required contact, subject and teaching details. “Competitive pay” gives no usable comparison; “Flexible” gives no teaching window. **Proposed:** keep **Math Tutor**; lead **“Teach live online classes in the math subjects you know best, from Algebra through AP Calculus.”** Replace “What you get” with **Hours, pay and teaching support**. Publish a verified pay unit/range, time zone and expected hours; until then avoid promising flexibility beyond what the team can honor. Before the form: **“Tell us which subjects you teach and how you would explain a difficult idea to a small group.”** Button **Submit tutor application**. Keep the policy link and existing acknowledgement; do not promise every applicant an interview. P1 for decision facts, P2 for wording.

### Diagnostic introductions, attempts and results

**Current / audience:** the general diagnostic serves undecided students, while subject checks serve students considering one class. All five live introductions said multiple choice and no calculator required. The general test showed 35 questions / 35 minutes; each subject check showed 20 / 20. Render the actual test's current settings, not these snapshot constants. Distinguish the timed test from an untimed sample; do not call this an official exam or infer an AP/SAT score from it.

| Public page | What the current intro covers | Recommended H1 and lead in addition to actual time/question count |
|---|---|---|
| `/diagnostic/common` | Mixed Algebra, Precalculus, AB and BC questions | **Check your starting point in math.** “Try questions from Algebra through AP Calculus BC and see how many you answer correctly. You don't need to choose a class first.” |
| `/diagnostic/algebra` | Equations, graphing, functions and models | **Algebra diagnostic.** “Check how you work with equations, graphs and functions before choosing the Algebra class.” |
| `/diagnostic/ap-precalculus` | Polynomial, exponential, trigonometric and other functions | **AP Precalculus diagnostic.** “Try questions about functions, from polynomials to trigonometry, before deciding where to start.” |
| `/diagnostic/ap-calculus-ab` | Limits, derivatives, integrals and applications | **AP Calculus AB diagnostic.** “Check your starting point with questions on limits, derivatives and integrals.” |
| `/diagnostic/ap-calculus-bc` | Parametric/polar curves, vectors, series and wider BC material | **AP Calculus BC diagnostic.** “Try BC questions, including polar curves and series. This is a course check, not a predicted AP score.” |

**Highest-priority discrepancy:** “Find your starting course” implies a match. The [results component](./src/components/features/diagnostic-test.tsx) displays percentage, counts of correct, incorrect and unanswered questions, duration where available, a courses link and an optional email question. It does not display a named course recommendation. Position this as a check with a possible follow-up, not an automated placement tool. P1 across hero, course guidance, result and metadata.

| Phase (source-reviewed; no live attempt submitted) | Proposed content / decision | Why |
|---|---|---|
| Intro → details | **Before you start:** “You'll enter your name, country and phone number for follow-up. The timer starts when you begin the questions.” Desktop: **Continue in full screen**; mobile: **Continue to your details**. | The first control advances to registration, not the first timed question. Give a privacy link before details. P1 |
| Question / interrupted | **“Stay on this tab. Leaving the test hides the questions, but the timer keeps running.”** On supported desktop widths explain the full-screen rule separately. Keep **Flag for review** and numbered question navigation. | Source computes remaining time from the original start time; “paused” refers to interaction, not the clock. Don't promise resumability or automatic submission in every interruption state. P1 |
| Review → submission | **Review your answers**. “Select a question to change your answer. When you're ready, submit your test to see your score.” Keep the count of unanswered questions visible. | Separates reviewing from committing an attempt. P2 |
| Result | **Your diagnostic result**. “This score is for this set of questions. It does not predict an exam score. Explore course topics or ask us about your result.” Buttons **Compare courses** / **Send a question**; explain the email reply only for the optional question. | Explains what the number means without diagnosing ability or promising item-level explanations. P1 |

### Shared recovery states and overlays (not additional pages)

- **Missing page/course/role/test:** production returned 404 on an unknown path; source offers home and course recovery. Keep **Go to homepage** and **Explore courses**. Proposed neutral body: **“We couldn't find that page. The address may have changed.”** Don't claim a course is full when the URL is invalid. P2.
- **Temporary failure vs empty catalog:** use **“We couldn't load the courses. Try again.”** with **Try again** for a read failure; **“No group courses are listed right now.”** for a successful empty read. Remove the unconfirmed promise that new courses are coming “soon”. For an unavailable diagnostic, **“This diagnostic isn't open right now. Explore the course topics or request a demo.”** P1. The checkout's `/courses` H1 already reads “Explore Courses”; do not re-implement the live-to-source fix. Finalize wording across surfaces together.
- **Demo dialog, floating help and inline form:** state that name, email and phone are required and the note is optional. If replies come by email, explain why phone is needed or ask the owner whether it can be optional. Keep field-level errors and a distinct sent state. Don't offer a demo as the main recovery path on a job application. P1.
- **Privacy detail for review:** diagnostic answers and flags are restored from session storage in the same tab; leaving a page is not necessarily equivalent to ending a tab session. The checkout's new launch notice can also store dismissal locally. Verify actual clearing behavior before asserting that device data disappears on navigation. Retention currently uses a broad need-based description; have operations establish the actual rule by record type before specifying dates.

## 17. Global SEO & Content Discoverability Audit

**Observed baseline:** the apex site redirected to `www` in the browser; representative live canonical and Open Graph URLs agreed with that host. Robots allows public pages, disallows `/admin` and `/api/`, and points to the live sitemap. Home, Algebra, the common diagnostic introduction and privacy emitted `index, follow`. This is crawl configuration, not evidence of actual indexation or rankings. Keep the public diagnostic introduction useful in its own right; don't publish personal results or attempts as search pages.

| Page / current title or intent | Proposed title | Proposed meta description |
|---|---|---|
| Home: “MathEncode \| AP Math Preparation” | **MathEncode — Live Online Math Classes** | Explore live online math classes in Algebra and AP math. Compare topics, try a free diagnostic or ask about one-to-one teaching. |
| Catalog: “AP courses · MathEncode” | **Math Courses: Algebra and AP Math · MathEncode** | Compare live small-group math courses by subject, topics and start date. Find Algebra, AP Precalculus and AP Calculus classes. |
| `/course/algebra` | **Live Online Algebra Course · MathEncode** | Explore equations, graphs and functions in a live small-group Algebra class. View the syllabus and cohort start date. |
| `/course/ap-precalculus` | **AP Precalculus Classes Online · MathEncode** | Study functions and trigonometry with a teacher. Explore the AP Precalculus topics and see when the next group starts. |
| `/course/ap-calculus-ab` | **AP Calculus AB Classes Online · MathEncode** | Explore limits, derivatives and integrals in a live AP Calculus AB class. See the syllabus and compare it with BC. |
| `/course/ap-calculus-bc` | **AP Calculus BC Classes Online · MathEncode** | Compare AB and BC topics and explore parametric curves, polar functions and infinite series in a live BC class. |
| `/premium`: “Private classes” | **Private Online Math Classes · MathEncode** | Ask about one-to-one teaching for a school topic or test. Tell us what you'd like to work on and receive a reply by email. |
| `/career` and role | **Math Teaching Jobs · MathEncode** / **Remote Math Tutor Role · MathEncode** | Listing: Browse open roles teaching math online in small groups. Role: Read the responsibilities of the remote Math Tutor role and apply online. |
| `/diagnostic/common` | **Free Math Course Diagnostic · MathEncode** | Check your math across Algebra and AP topics in a timed, multiple-choice diagnostic. See your score and ask a question about your result. |
| Four subject diagnostic intros | **Free [exact subject] Diagnostic · MathEncode** | Use the matching §16 subject lead plus the configured question count and time; e.g., “Try 20 Algebra questions in 20 minutes, covering equations, graphs and functions.” Keep generated descriptions complete rather than truncating a topic list mid-sentence. |
| `/privacy` | **Privacy Policy · MathEncode** (keep) | Learn how MathEncode handles information from class requests, diagnostic tests and tutor applications, and how to contact us. |

Do not target “SAT Math classes” with an empty landing page. On launch, add one substantive course page with actual scope and availability, link it from catalog and learning contexts, and include it in the sitemap. Use the general math query on home, selection intent on the catalog, and subject-specific queries on detail pages. Metadata can describe a comparison only when the corresponding page actually delivers it.

**Implementation notes (after approval):**

- **Page headings:** preserve one descriptive H1 in the main content of each page or active test phase, H2 for major decisions, H3 for individual topics/cards. Catalog: “Explore math courses” → subject card headings. Private: “One-to-one math classes” → “When a private class makes sense” / “How to ask about fees and times”. On details remove filler like “The essentials” above “At a glance” rather than add a new level. Ensure hard line breaks do not join words in accessible names.
- **Shared descriptions:** the organization graph reuses the site description; the catalog graph separately names the page “AP courses”. Update both, as well as the AP-only home [share image](./src/app/%28main%29/opengraph-image.tsx) and its alternative text. Otherwise a parent sharing the newly broadened site will still send an AP-only card.
- **Structured data:** preserve Course and CourseInstance, LearningResource, Service, JobPosting, list and breadcrumb relationships where they describe visible content. Check dates against the actual cohort, role status against open vacancies, and “Worldwide” against real availability. No stand-in stats, invented reviews, prices, accreditations or free-course schema for a free demo.
- **Internal paths:** connect AB ↔ BC, the general diagnostic ↔ catalog, subject detail → matching subject check, and group ↔ private. Preserve exact subject wording in link text. Make dates, availability and real topic differences carry the unique value; avoid cloned location or exam pages with no distinct offering. After launch, spot-check canonical, H1, title, description and share preview together, including an empty catalog and unpublished test.

## 18. Recommended Brand Voice & Writing Guidelines

Sound like a teacher at a whiteboard: clear about the next step, patient about uncertainty and precise about the mathematics. Not a motivational speaker or a testing authority.

| Use case | Write this way | Avoid |
|---|---|---|
| Headlines | Name a task or a subject. “Compare AB and BC.” Keep broad promises in the hero, not on every page. | “Unlock your potential”; vague questions with no answer below. |
| Student copy | Use “you”; name the idea, then what you do with it: “Use graphs to compare functions.” | “Weak students”, “easy”, guaranteed scores, prescribing a path based on one result. |
| Parent copy | Explain teacher, format, timing, fee and next contact. “We'll email you to arrange a time.” | Unverified success rates, implied College Board endorsement, false urgency. |
| Course copy | Exact subject name, representative topic and a meaningful distinction. Label foundations without calling them remedial. | A generic paragraph repeated under four course names. |
| Paid offers | Say **private class**, **fee per class** or the verified billing unit. Separate an inquiry from an agreement. | “Premium experience”, “upgrade”, “free” without saying what is free. |
| CTAs and confirmations | Verb + object: **Explore math courses**, **Request a free demo**, **Submit application**. Confirm what was sent and what happens next. | “Get started”, “Learn more” for every action, “Booked!” without a confirmed time. |
| Vocabulary | Teacher, student, small group, live online, topic, practice, diagnostic result. Write US “math” in public copy; keep official subject capitalization. | Cohort jargon for first-time visitors, “transformative”, “seamless”, “master effortlessly”. |

## 19. Global Content Consistency Improvements

| Concept | One public term / rule | Surfaces to synchronize |
|---|---|---|
| Brand vs exam | **MathEncode** for the organization; **math** for the domain; exact exam only where true. | Navbar, homepage, footer, metadata, art labels, error recovery, forms. |
| Group vs private | **Small-group class** / **private class**; explain “one teacher and one student” on first mention. | Premium navigation, cards, form labels, confirmations and privacy after review. |
| Demo | **Request a free demo** for submission; **booked** only after a time is agreed. | Sticky help, stories, dialog, inline form, details and footer. |
| Diagnostic | **General diagnostic** checks several subjects; **[subject] diagnostic** checks one subject. | Intro, course card/detail, links, results, email follow-up. Use time/format from actual configuration. |
| Dates and availability | Separate **Cohort starts**, **Target exam**, **Class times**. Suppress expired or unconfirmed urgency. | Cards, detail, announcements, share snippets and schema. |
| Social proof | Original words with consent; figures with source, definition, period, owner and review date. | About, stories, campaign copy. Never convert a testimonial into a typical-outcome claim. |

## 20. Prioritised Improvement Roadmap

| Order | Owner and deliverable | Release / learning criterion |
|---|---|---|
| P0 • Before promoting current cohorts | Academic lead verifies AB date and target exam. Founder removes or substantiates stand-in stats. Privacy owner checks student media and material notices. | Published date/sitting make sense together. No unsupported success number, implied endorsement or unapproved student evidence. |
| P1 • First editorial release, after approval | Content + product synchronize hero, course taxonomy, navigation, private offer and footer; admissions confirms reply process, fees and class facts. | The same action is named consistently from first CTA through receipt. No SAT availability implied. Live catalog stays authoritative. |
| P1 • Assessment and form review | Assessment owner tests common/subject and unavailable states on desktop and touch; privacy owner checks field notices; recruiting confirms job terms. | A learner knows time, information required, interruption rules and meaning of the result before the timer starts; applicant can judge basic fit. |
| P2 • Discovery and readability | Content + SEO align page titles/descriptions, headings, internal links and schema. Check wrapping and tap targets after real strings change. | A reviewer can distinguish subject pages and action types from titles and links alone. |
| P3 • Validate rather than add copy | Moderated sessions: include SAT and AP students, parents, private-class prospects and a tutor applicant. Compare current vs proposed text at phone and desktop widths. | Record task success, misinterpretations, first click, hesitation and wording recalled. Prioritize recurring misunderstandings, not subjective votes. |

**Measurement plan, not existing analytics:** first establish a consent-appropriate baseline. Distinguish course-detail views from demo requests, successful requests from confirmed bookings, diagnostic starts from completed attempts, and private inquiries from paid enrollments. Segment by entry page and device where appropriate, not by inferred age; never log diagnostic answers or form content as marketing events. If analytics are introduced, revisit the policy first. Use moderated observation where tracking is unnecessary.

## 21. Research Sources & References

- **First-party evidence:** [live site](https://www.mathencode.com/), [live catalog](https://www.mathencode.com/courses), [production inventory](https://www.mathencode.com/sitemap.xml), [private classes](https://www.mathencode.com/premium), [policy](https://www.mathencode.com/privacy); [public route source](./src/app/%28main%29/), [marketing components](./src/components/features/), [shared navigation](./src/components/layout/), [proof caveat](./src/data/public-facts.ts), [metadata](./src/lib/seo.ts), [sitemap](./src/app/sitemap.ts). Live findings observed 20 November 2026; source-only conditions are not assertions that every state was triggered in production.
- **Competitive evidence:** the eight linked official sources in §6 are the comparison set. Product pages show how the companies communicate; they are not independent evaluations of efficacy.
- **Course scope and timing:** College Board’s [Precalculus](https://apstudents.collegeboard.org/courses/ap-precalculus), [Calculus AB](https://apstudents.collegeboard.org/courses/ap-calculus-ab), [Calculus BC](https://apstudents.collegeboard.org/courses/ap-calculus-bc) and [SAT practice hub](https://satsuite.collegeboard.org/sat/practice-preparation). Use official exam names; do not imply a partnership.
- **UX evidence:** [NN/g on link scanning](https://www.nngroup.com/articles/first-2-words-a-signal-for-scanning/); [parent discussion on interpreting practice scores](https://talk.collegeconfidential.com/t/is-the-practice-sat-test-bluebook-accurate/3668724) for a qualitative question only. Site-specific effects on conversion or learning require direct testing.

## 22. Open Questions & Information Requiring Confirmation

1. **Academic lead:** Which exam sitting does the AB cohort serve? Who verifies start dates and changes stale dates on cards, pages and notices? Which prerequisites, course hours and time zones can be published?
2. **Product owner:** Is SAT Math an existing private capability, a planned group course, or neither? What precise public action, if any, can an SAT student take today? No enrollment or waitlist promise without a real workflow.
3. **Admissions:** What do group and private classes cost, in which currency/unit? Is a demo available for both? Who responds to requests, when, and what is agreed before payment?
4. **Academic + assessment owners:** What does each result measure? How are recommendations chosen and checked? What accessibility accommodations, interruption recovery or alternatives exist? How should the family interpret a borderline result?
5. **Founder:** What evidence, dates, denominators and definition of success support each statistic? Does teaching experience describe the company or an individual? Which student accounts have current publication consent?
6. **Privacy + operations:** Who controls the data, where does it go, who can access it, how long is it kept, and how are student/guardian requests handled? Which local storage, hosting logs, cookies and vendors match the public notice?
7. **Hiring owner:** Is the role actively staffed? Which subjects, time zones, hours, pay basis, qualifications and review steps are real? What should applicants expect after submitting?

**Approval gate:** publish none of the proposed changes until the product team approves the brand direction and the relevant owners verify their facts.
