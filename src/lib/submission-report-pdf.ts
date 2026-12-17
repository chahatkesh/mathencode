import "server-only";
import path from "node:path";
import PDFDocument from "pdfkit";
import { formatDuration } from "~/lib/duration";
import { readableMath } from "~/lib/math-markup";
import { scholarshipTier } from "~/lib/scholarship";
import type {
  DiagnosticAnswerReview,
  DiagnosticSubmissionDetail,
} from "~/types";

const INK = "#243037";
const MUTED = "#5E6A71";
const RULE = "#D7DEE2";
const ACCENT = "#FF6700";
const SLATE = "#37474F";
const CORRECT = "#176B45";
const INCORRECT = "#9F2D22";
const PANEL = "#F4F7F8";

const PAGE = {
  top: 72,
  bottom: 64,
  left: 54,
  right: 54,
} as const;

type ReportDocument = InstanceType<typeof PDFDocument>;

function fontFile(name: string) {
  return path.join(process.cwd(), "src/assets/og", name);
}

const LOGO_MARK = path.join(process.cwd(), "src/assets/og/logo-mark.png");

export function reportFilename(studentName: string) {
  const slug = studentName
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return `MathEncode-Scholarship-Report-${slug || "Student"}.pdf`;
}

function reportDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const formatted = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hourCycle: "h12",
    timeZone: "Asia/Kolkata",
  }).format(date);
  return `${formatted} IST`;
}

function referenceFor(id: string) {
  const tail = id
    .replace(/[^a-f0-9]/gi, "")
    .slice(-8)
    .toUpperCase();
  return `ME-${tail || "REPORT"}`;
}

export function scholarshipStanding(percentage: number) {
  const tier = scholarshipTier(percentage);
  if (tier === "merit") {
    return "This score meets the 85% standard for a 25% merit scholarship. A parent session is included with this result.";
  }
  if (tier === "partial") {
    return "This score meets the 75% standard for a 10% merit scholarship. A parent session is included with this result.";
  }
  return "Completing the test qualifies the student for a free parent session and a demo class.";
}

function contentWidth(doc: ReportDocument) {
  return doc.page.width - PAGE.left - PAGE.right;
}

function ensureSpace(doc: ReportDocument, needed: number) {
  const limit = doc.page.height - PAGE.bottom;
  if (doc.y + needed > limit) doc.addPage();
}

function rule(doc: ReportDocument, color = RULE) {
  const y = doc.y;
  doc
    .save()
    .strokeColor(color)
    .lineWidth(0.6)
    .moveTo(PAGE.left, y)
    .lineTo(doc.page.width - PAGE.right, y)
    .stroke()
    .restore();
  doc.y = y + 12;
  doc.x = PAGE.left;
}

function sectionLabel(doc: ReportDocument, label: string) {
  ensureSpace(doc, 36);
  doc
    .font("FiraBold")
    .fontSize(8)
    .fillColor(ACCENT)
    .text(label, PAGE.left, doc.y, {
      width: contentWidth(doc),
      characterSpacing: 1.1,
    });
  doc.y += 6;
  rule(doc, ACCENT);
}

function writeFields(
  doc: ReportDocument,
  x: number,
  width: number,
  rows: Array<[string, string]>,
  startY: number,
) {
  let y = startY;
  for (const [label, value] of rows) {
    doc.font("Fira").fontSize(8).fillColor(MUTED);
    doc.text(label.toUpperCase(), x, y, {
      width,
      characterSpacing: 0.7,
    });
    y = doc.y + 2;
    doc.font("Fira").fontSize(10.5).fillColor(INK);
    doc.text(value, x, y, { width, characterSpacing: 0 });
    y = doc.y + 12;
  }
  return y;
}

function answerStatus(question: DiagnosticAnswerReview) {
  if (question.isCorrect) return { label: "Correct", color: CORRECT };
  if (question.selectedIndex === null) {
    return { label: "Unanswered", color: MUTED };
  }
  return { label: "Incorrect", color: INCORRECT };
}

function optionNote(question: DiagnosticAnswerReview, optionIndex: number) {
  const selected = question.selectedIndex === optionIndex;
  const correct = question.correctIndex === optionIndex;
  if (selected && correct) return "Student's answer, and the correct answer";
  if (correct) return "Correct answer";
  if (selected) return "Student's answer";
  return "";
}

function writeQuestion(
  doc: ReportDocument,
  question: DiagnosticAnswerReview,
  index: number,
) {
  ensureSpace(doc, 96);
  const status = answerStatus(question);
  const y = doc.y;
  const width = contentWidth(doc);
  doc.font("FiraBold").fontSize(11).fillColor(INK);
  doc.text(`Question ${index + 1}`, PAGE.left, y, { width: width * 0.62 });
  const titleBottom = doc.y;
  doc.font("FiraBold").fontSize(8).fillColor(status.color);
  doc.text(status.label.toUpperCase(), PAGE.left, y + 2, {
    width,
    align: "right",
    characterSpacing: 0.6,
  });
  doc.y = Math.max(titleBottom, doc.y) + 8;
  doc.x = PAGE.left;
  doc
    .font("Fira")
    .fontSize(10.5)
    .fillColor(INK)
    .text(readableMath(question.prompt) || "Question text was not stored.", {
      width,
      characterSpacing: 0,
    });
  doc.moveDown(0.45);

  question.options.forEach((option, optionIndex) => {
    const note = optionNote(question, optionIndex);
    const selected = question.selectedIndex === optionIndex;
    const correct = question.correctIndex === optionIndex;
    const color = correct ? CORRECT : selected ? INCORRECT : INK;
    const letter = String.fromCharCode(65 + optionIndex);
    const shown = readableMath(option);
    const line = note
      ? `${letter}.  ${shown}    ${note}`
      : `${letter}.  ${shown || "—"}`;
    ensureSpace(doc, 18);
    doc.font("Fira").fontSize(10).fillColor(color).text(line, {
      width,
      characterSpacing: 0,
    });
    doc.moveDown(0.15);
  });

  if (question.selectedIndex === null) {
    doc.moveDown(0.2);
    doc
      .font("Fira")
      .fontSize(9)
      .fillColor(MUTED)
      .text("No answer was submitted for this question.", {
        width,
        characterSpacing: 0,
      });
  }

  if (question.explanation.trim()) {
    doc.moveDown(0.35);
    doc.font("FiraBold").fontSize(8).fillColor(MUTED);
    doc.text("EXPLANATION", { width, characterSpacing: 0.7 });
    doc.moveDown(0.15);
    doc.font("Fira").fontSize(10).fillColor(INK);
    doc.text(readableMath(question.explanation.trim()), {
      width,
      characterSpacing: 0,
    });
  }

  doc.moveDown(0.7);
  rule(doc);
}

function writeResult(
  doc: ReportDocument,
  submission: DiagnosticSubmissionDetail,
) {
  const standing = scholarshipStanding(submission.percentage);
  const width = contentWidth(doc);
  const inner = width - 32;
  const stats = `${submission.correct} correct  ·  ${submission.incorrect} incorrect  ·  ${submission.unanswered} unanswered  ·  ${submission.totalQuestions} questions`;
  const statsWidth = width - 156;
  doc.font("Fira").fontSize(9);
  const statsHeight = doc.heightOfString(stats, {
    width: statsWidth,
    characterSpacing: 0,
  });
  doc.font("Fira").fontSize(10);
  const standingHeight = doc.heightOfString(standing, {
    width: inner,
    characterSpacing: 0,
  });
  const standingTop = Math.max(66, 36 + statsHeight + 14);
  const boxHeight = standingTop + standingHeight + 16;
  ensureSpace(doc, boxHeight + 8);
  const x = PAGE.left;
  const y = doc.y;
  doc.save();
  doc.roundedRect(x, y, width, boxHeight, 4).fill(PANEL);
  doc.restore();

  doc.font("FiraBold").fontSize(8).fillColor(ACCENT);
  doc.text("RESULT", x + 16, y + 14, { width: inner, characterSpacing: 1.1 });
  doc.font("Bitter").fontSize(26).fillColor(SLATE);
  doc.text(`${submission.percentage}%`, x + 16, y + 28, {
    width: 110,
    lineBreak: false,
    characterSpacing: 0,
  });
  doc.font("Fira").fontSize(9).fillColor(MUTED);
  doc.text(stats, x + 136, y + 40, {
    width: statsWidth,
    characterSpacing: 0,
  });
  doc.font("Fira").fontSize(10).fillColor(INK);
  doc.text(standing, x + 16, y + standingTop, {
    width: inner,
    characterSpacing: 0,
  });
  doc.x = PAGE.left;
  doc.y = y + boxHeight + 16;
}

function stampPages(doc: ReportDocument) {
  const range = doc.bufferedPageRange();
  for (let index = 0; index < range.count; index += 1) {
    doc.switchToPage(range.start + index);
    const previousBottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    const left = PAGE.left;
    const right = doc.page.width - PAGE.right;
    const width = right - left;
    doc.save();
    doc
      .strokeColor(ACCENT)
      .lineWidth(1.25)
      .moveTo(left, 48)
      .lineTo(right, 48)
      .stroke();
    doc
      .strokeColor(RULE)
      .lineWidth(0.4)
      .moveTo(left, doc.page.height - 42)
      .lineTo(right, doc.page.height - 42)
      .stroke();
    doc.restore();
    const logoHeight = 18;
    const logoY = 26;
    doc.image(LOGO_MARK, left, logoY, { height: logoHeight });
    doc.font("Fira").fontSize(8).fillColor(MUTED);
    doc.text("Scholarship Test Report", left, logoY + (logoHeight - 8) / 2, {
      width,
      align: "right",
      lineBreak: false,
      characterSpacing: 0,
    });
    const footerY = doc.page.height - 30;
    doc.font("Fira").fontSize(8).fillColor(MUTED);
    doc.text("Confidential", left, footerY, {
      width: width / 3,
      lineBreak: false,
      characterSpacing: 0,
    });
    doc.text(`Page ${index + 1} of ${range.count}`, left, footerY, {
      width,
      align: "center",
      lineBreak: false,
    });
    doc.text("learn@mathencode.com", left, footerY, {
      width,
      align: "right",
      lineBreak: false,
    });
    doc.page.margins.bottom = previousBottom;
    doc.x = PAGE.left;
    doc.y = PAGE.top;
  }
}

function writeReport(
  doc: ReportDocument,
  submission: DiagnosticSubmissionDetail,
) {
  const width = contentWidth(doc);
  doc.x = PAGE.left;
  doc.y = PAGE.top;
  doc.font("Bitter").fontSize(22).fillColor(SLATE);
  doc.text("Scholarship Test Report", PAGE.left, PAGE.top, {
    width,
    characterSpacing: 0,
  });
  doc.moveDown(0.25);
  doc.font("Fira").fontSize(10).fillColor(MUTED);
  doc.text("Official record of the Scholarship Test submitted to MathEncode.", {
    width,
    characterSpacing: 0,
  });
  doc.moveDown(0.45);
  doc.font("Fira").fontSize(9).fillColor(INK);
  doc.text(
    `Report date    ${reportDate(submission.createdAt)}          Reference    ${referenceFor(submission.id)}`,
    { width, characterSpacing: 0 },
  );
  doc.moveDown(0.8);
  rule(doc);

  sectionLabel(doc, "STUDENT AND ASSESSMENT");
  const columnGap = 28;
  const columnWidth = (width - columnGap) / 2;
  const columnsStart = doc.y;
  const taken =
    submission.durationSeconds > 0
      ? formatDuration(submission.durationSeconds)
      : "Not recorded";
  const allowed =
    submission.timeLimitMinutes > 0
      ? `${submission.timeLimitMinutes} minutes`
      : "Not recorded";
  const leftEnd = writeFields(
    doc,
    PAGE.left,
    columnWidth,
    [
      ["Student", submission.studentName],
      ["Email", submission.email.trim() || "Not provided"],
      ["Phone", submission.contactNumber],
      ["Country", submission.country],
    ],
    columnsStart,
  );
  const rightEnd = writeFields(
    doc,
    PAGE.left + columnWidth + columnGap,
    columnWidth,
    [
      ["Test", submission.testTitle],
      ["Course", submission.courseTitle],
      ["Submitted", reportDate(submission.createdAt)],
      ["Time allowed", allowed],
      ["Time taken", taken],
    ],
    columnsStart,
  );
  doc.x = PAGE.left;
  doc.y = Math.max(leftEnd, rightEnd) + 4;

  writeResult(doc, submission);

  sectionLabel(doc, "ANSWER RECORD");
  doc.font("Fira").fontSize(10).fillColor(MUTED);
  doc.text(
    "Each question below is one assigned to this student, shown with the answer submitted and the correct answer.",
    { width, characterSpacing: 0 },
  );
  doc.moveDown(0.8);

  if (submission.questions.length === 0) {
    doc.font("Fira").fontSize(10).fillColor(INK);
    doc.text("Question-level answers were not stored with this submission.", {
      width,
    });
  } else {
    submission.questions.forEach((question, index) => {
      writeQuestion(doc, question, index);
    });
  }

  ensureSpace(doc, 48);
  doc.font("Fira").fontSize(9).fillColor(MUTED);
  doc.text(
    "End of report. This document records the result saved when the test was submitted.",
    { width, characterSpacing: 0 },
  );
}

export function renderSubmissionReport(submission: DiagnosticSubmissionDetail) {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      bufferPages: true,
      margins: { ...PAGE },
      info: {
        Title: `Scholarship Test Report — ${submission.studentName}`,
        Author: "MathEncode",
        Subject: submission.testTitle,
        Creator: "MathEncode",
      },
    });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("error", reject);
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.registerFont("Fira", fontFile("fira-sans-600.ttf"));
    doc.registerFont("FiraBold", fontFile("fira-sans-700.ttf"));
    doc.registerFont("Bitter", fontFile("bitter-700.ttf"));
    writeReport(doc, submission);
    stampPages(doc);
    doc.end();
  });
}
