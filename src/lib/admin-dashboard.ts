import "server-only";
import { ensureDb } from "~/lib/mongodb";
import Course from "~/models/course";
import DiagnosticSubmission from "~/models/diagnostic-submission";
import DiagnosticTest from "~/models/diagnostic-test";
import FormSubmission from "~/models/form-submission";
import TutorApplication from "~/models/tutor-application";
import WaitlistEntry from "~/models/waitlist-entry";
import type { AdminDashboardStats } from "~/types/admin-dashboard";

export async function loadAdminDashboard(): Promise<AdminDashboardStats> {
  await ensureDb("Admin dashboard");
  const [
    demoRequests,
    nonContactedRequests,
    tutorApplications,
    pendingApplications,
    courses,
    waitlistSignups,
    tests,
    publishedTests,
    diagnosticSubmissions,
    unseenSubmissions,
  ] = await Promise.all([
    FormSubmission.countDocuments(),
    FormSubmission.countDocuments({ contacted: { $ne: true } }),
    TutorApplication.countDocuments(),
    TutorApplication.countDocuments({
      $or: [{ status: "pending" }, { status: { $exists: false } }],
    }),
    Course.countDocuments(),
    WaitlistEntry.countDocuments(),
    DiagnosticTest.countDocuments({ scope: "common" }),
    DiagnosticTest.countDocuments({ scope: "common", published: true }),
    DiagnosticSubmission.countDocuments({ scope: "common" }),
    DiagnosticSubmission.countDocuments({
      scope: "common",
      seen: { $ne: true },
    }),
  ]);
  return {
    demoRequests,
    nonContactedRequests,
    tutorApplications,
    pendingApplications,
    courses,
    waitlistSignups,
    tests,
    publishedTests,
    diagnosticSubmissions,
    unseenSubmissions,
    updatedAt: new Date().toISOString(),
  };
}
