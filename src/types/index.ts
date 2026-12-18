import type { CoursePricing } from "~/lib/course-pricing";

export type { CoursePricing } from "~/lib/course-pricing";

export type FormRequestKind = "demo" | "mentorship";

export interface FormSubmission {
  _id: string;
  name: string;
  email: string;
  contactNumber: string;
  countryCode?: string;
  country?: string;
  timezone?: string;
  message: string;
  goals?: string;
  expectations?: string;
  subjects?: string[];
  grade?: string;
  availability?: string;
  sourceCourse?: string;
  kind?: FormRequestKind;
  createdAt: string;
  contacted: boolean;
}

export type TutorApplicationStatus =
  "pending" | "reviewing" | "interviewed" | "accepted" | "rejected";

export interface TutorApplicationRecord {
  _id: string;
  name: string;
  email: string;
  contactNumber: string;
  subject: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  status: TutorApplicationStatus;
}

export type CourseCategory = "AP" | "SAT";

export interface MarketingCourse {
  id: string;
  publicId: number;
  slug: string;
  title: string;
  description: string;
  startDate: string | null;
  topics: string[];
  category: CourseCategory | null;
  enrolling: boolean;
  pricing: CoursePricing | null;
}

export interface AdminCourse extends MarketingCourse {
  createdAt: string;
  updatedAt: string;
}

export interface DiagnosticQuestionPublic {
  id: string;
  prompt: string;
  options: string[];
}

export interface DiagnosticTestPublic {
  id: string;
  title: string;
  instructions: string[];
  timeLimitMinutes: number;
  /** How many questions this student answers. */
  questionCount: number;
  /** One bank question shown on the landing page. Omitted once the attempt starts. */
  sampleQuestion?: DiagnosticQuestionPublic | null;
  questions: DiagnosticQuestionPublic[];
}

export interface DiagnosticQuestionAdmin extends DiagnosticQuestionPublic {
  code: string;
  topic: string;
  difficulty: string;
  correctIndex: number;
  explanation: string;
}

export interface DiagnosticPaperSlot {
  topic: string;
  difficulty: "Easy" | "Medium" | "Hard";
  count: number;
}

export interface DiagnosticTestAdmin {
  id: string;
  courseId: string;
  title: string;
  instructions: string[];
  timeLimitMinutes: number;
  questionsPerAttempt: number;
  paper: DiagnosticPaperSlot[];
  published: boolean;
  questions: DiagnosticQuestionAdmin[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminTestCourseSummary {
  id: string;
  publicId: number;
  title: string;
}

export interface AdminTestListItem {
  course: AdminTestCourseSummary;
  test: null | {
    id: string;
    title: string;
    published: boolean;
    questionCount: number;
    questionsPerAttempt: number;
    timeLimitMinutes: number;
    updatedAt: string;
  };
}

export interface DiagnosticResult {
  courseTitle: string;
  testTitle: string;
  totalQuestions: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  percentage: number;
  durationSeconds: number;
  timeLimitMinutes: number;
}

export interface DiagnosticReport extends DiagnosticResult {
  questions: DiagnosticAnswerReview[];
}

export interface DiagnosticSubmissionSummary extends DiagnosticResult {
  id: string;
  studentName: string;
  email: string;
  contactNumber: string;
  country: string;
  countryCode: string;
  courseId: string;
  createdAt: string;
  seen: boolean;
}

export interface DiagnosticAnswerReview {
  questionId: string;
  code: string;
  topic: string;
  difficulty: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  selectedIndex: number | null;
  explanation: string;
  isCorrect: boolean;
}

export interface DiagnosticSubmissionDetail extends DiagnosticSubmissionSummary {
  questions: DiagnosticAnswerReview[];
}
