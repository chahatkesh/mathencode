import "server-only";
import path from "node:path";
import PDFDocument from "pdfkit";
import { formatDuration } from "~/lib/duration";
import { readableMath } from "~/lib/math-markup";
import { scholarshipTier } from "~/lib/scholarship";
import { DIFFICULTIES, topicScores, type Difficulty } from "~/lib/test-paper";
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

type TopicDetail = {
  topic: string;
  correct: number;
  total: number;
  percentage: number;
  difficulties: Array<{
    difficulty: Difficulty;
    correct: number;
    total: number;
  }>;
};

function difficultyScores(
  questions: readonly { difficulty?: string; isCorrect: boolean }[],
) {
  return DIFFICULTIES.flatMap((difficulty) => {
    const group = questions.filter(
      (question) => question.difficulty === difficulty,
    );
    if (group.length === 0) return [];
    return [
      {
        difficulty,
        correct: group.filter((question) => question.isCorrect).length,
        total: group.length,
      },
    ];
  });
}

function topicDetails(
  questions: readonly {
    topic?: string;
    difficulty?: string;
    isCorrect: boolean;
  }[],
): TopicDetail[] {
  return topicScores(questions).map((score) => {
    const group = questions.filter(
      (question) => question.topic === score.topic,
    );
    return {
      ...score,
      percentage: score.total
        ? Math.round((score.correct / score.total) * 100)
        : 0,
      difficulties: difficultyScores(group),
    };
  });
}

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
  const topicLine = [question.topic, question.difficulty, question.code]
    .filter((part) => part.trim())
    .join(" · ");
  doc.font("FiraBold").fontSize(11).fillColor(INK);
  doc.text(
    topicLine
      ? `Question ${index + 1}  ·  ${topicLine}`
      : `Question ${index + 1}`,
    PAGE.left,
    y,
    { width: width * 0.62 },
  );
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

function scoreColor(percentage: number) {
  if (percentage >= 75) return CORRECT;
  if (percentage >= 50) return ACCENT;
  return INCORRECT;
}

function readinessLabel(percentage: number) {
  if (percentage >= 85) return "Solid";
  if (percentage >= 60) return "Developing";
  return "Needs work";
}

function writeBar(
  doc: ReportDocument,
  x: number,
  y: number,
  width: number,
  fraction: number,
  color: string,
) {
  const fill = Math.max(0, Math.min(width, width * fraction));
  doc.save();
  doc.roundedRect(x, y, width, 7, 3).fill("#E3E8EB");
  if (fill > 1) {
    doc.roundedRect(x, y, fill, 7, Math.min(3, fill / 2)).fill(color);
  }
  doc.restore();
}

function writeDifficulty(
  doc: ReportDocument,
  submission: DiagnosticSubmissionDetail,
) {
  const rows = difficultyScores(submission.questions);
  if (rows.length === 0) return;
  sectionLabel(doc, "SCORE BY DIFFICULTY");
  const width = contentWidth(doc);
  doc.font("Fira").fontSize(10).fillColor(MUTED);
  doc.text(
    "The paper is ordered easy, then medium, then hard. This is the score inside each band.",
    { width, characterSpacing: 0 },
  );
  doc.moveDown(0.6);
  const gap = 10;
  const cardWidth = (width - gap * (rows.length - 1)) / rows.length;
  const cardHeight = 72;
  ensureSpace(doc, cardHeight + 8);
  const y = doc.y;
  rows.forEach((row, index) => {
    const percentage = row.total
      ? Math.round((row.correct / row.total) * 100)
      : 0;
    const x = PAGE.left + index * (cardWidth + gap);
    doc.save();
    doc.roundedRect(x, y, cardWidth, cardHeight, 4).fill(PANEL);
    doc.restore();
    doc.font("FiraBold").fontSize(8).fillColor(ACCENT);
    doc.text(row.difficulty.toUpperCase(), x + 12, y + 12, {
      width: cardWidth - 24,
      characterSpacing: 0.8,
    });
    doc.font("Bitter").fontSize(18).fillColor(scoreColor(percentage));
    doc.text(`${percentage}%`, x + 12, y + 28, {
      width: cardWidth - 24,
      lineBreak: false,
      characterSpacing: 0,
    });
    doc.font("Fira").fontSize(9).fillColor(MUTED);
    doc.text(`${row.correct} of ${row.total}`, x + 12, y + 50, {
      width: cardWidth - 24,
      lineBreak: false,
      characterSpacing: 0,
    });
  });
  doc.x = PAGE.left;
  doc.y = y + cardHeight + 16;
}

function writeTopicCard(doc: ReportDocument, topic: TopicDetail) {
  const width = contentWidth(doc);
  const inner = width - 32;
  const diffLine = topic.difficulties
    .map((item) => `${item.difficulty}  ${item.correct}/${item.total}`)
    .join("      ");
  doc.font("FiraBold").fontSize(11);
  const nameHeight = doc.heightOfString(topic.topic, { width: inner - 64 });
  doc.font("Fira").fontSize(9);
  const diffHeight = doc.heightOfString(diffLine || " ", { width: inner });
  const boxHeight = 14 + nameHeight + 4 + 12 + 8 + 7 + 8 + diffHeight + 14;
  ensureSpace(doc, boxHeight + 8);
  const x = PAGE.left;
  const y = doc.y;
  doc.save();
  doc.roundedRect(x, y, width, boxHeight, 4).fill(PANEL);
  doc.restore();
  const nameY = y + 14;
  doc.font("FiraBold").fontSize(11).fillColor(INK);
  doc.text(topic.topic, x + 16, nameY, {
    width: inner - 64,
    characterSpacing: 0,
  });
  doc.font("FiraBold").fontSize(12).fillColor(scoreColor(topic.percentage));
  doc.text(`${topic.percentage}%`, x + 16, nameY, {
    width: inner,
    align: "right",
    lineBreak: false,
    characterSpacing: 0,
  });
  doc.font("Fira").fontSize(9).fillColor(MUTED);
  doc.text(
    `${topic.correct} of ${topic.total} correct  ·  ${readinessLabel(topic.percentage)}`,
    x + 16,
    nameY + nameHeight + 4,
    { width: inner, lineBreak: false, characterSpacing: 0 },
  );
  const barY = nameY + nameHeight + 4 + 12 + 8;
  writeBar(
    doc,
    x + 16,
    barY,
    inner,
    topic.percentage / 100,
    scoreColor(topic.percentage),
  );
  doc.font("Fira").fontSize(9).fillColor(INK);
  doc.text(diffLine, x + 16, barY + 7 + 8, {
    width: inner,
    characterSpacing: 0,
  });
  doc.x = PAGE.left;
  doc.y = y + boxHeight + 8;
}

function writeTopics(
  doc: ReportDocument,
  submission: DiagnosticSubmissionDetail,
) {
  const topics = topicDetails(submission.questions);
  if (topics.length === 0) return;
  sectionLabel(doc, "SCORE BY TOPIC");
  const width = contentWidth(doc);
  doc.font("Fira").fontSize(10).fillColor(MUTED);
  doc.text(
    "Each topic on this student's paper. The bar is the share answered correctly. Easy, medium, and hard are counted separately underneath.",
    { width, characterSpacing: 0 },
  );
  doc.moveDown(0.7);
  for (const topic of topics) writeTopicCard(doc, topic);
}

function answerChoice(question: DiagnosticAnswerReview, index: number | null) {
  if (index === null) return "No answer selected";
  return readableMath(question.options[index] ?? "") || "—";
}

function writeReview(
  doc: ReportDocument,
  submission: DiagnosticSubmissionDetail,
) {
  const missed = submission.questions.flatMap((question, index) =>
    question.isCorrect ? [] : [{ question, number: index + 1 }],
  );
  sectionLabel(doc, "QUESTIONS TO REVIEW");
  const width = contentWidth(doc);
  if (missed.length === 0) {
    doc.font("Fira").fontSize(10).fillColor(INK);
    doc.text("Every question on this paper was answered correctly.", {
      width,
      characterSpacing: 0,
    });
    doc.moveDown(0.6);
    return;
  }
  doc.font("Fira").fontSize(10).fillColor(MUTED);
  doc.text(
    `${missed.length} ${missed.length === 1 ? "question needs" : "questions need"} another look. Unanswered questions score zero. The explanation is the one stored with the question.`,
    { width, characterSpacing: 0 },
  );
  doc.moveDown(0.7);
  for (const { question, number } of missed) {
    const topicLine = [question.topic, question.difficulty, question.code]
      .filter((part) => part.trim())
      .join(" · ");
    const status = answerStatus(question);
    const prompt =
      readableMath(question.prompt) || "Question text was not stored.";
    const yours = answerChoice(question, question.selectedIndex);
    const correct = answerChoice(question, question.correctIndex);
    const why = readableMath(question.explanation.trim());
    doc.font("FiraBold").fontSize(11);
    const title = topicLine
      ? `Question ${number}  ·  ${topicLine}`
      : `Question ${number}`;
    const titleHeight = doc.heightOfString(title, { width: width * 0.7 });
    ensureSpace(doc, titleHeight + 72);
    const y = doc.y;
    doc.font("FiraBold").fontSize(11).fillColor(INK);
    doc.text(title, PAGE.left, y, { width: width * 0.7, characterSpacing: 0 });
    const titleBottom = doc.y;
    doc.font("FiraBold").fontSize(8).fillColor(status.color);
    doc.text(status.label.toUpperCase(), PAGE.left, y + 2, {
      width,
      align: "right",
      characterSpacing: 0.6,
    });
    doc.y = Math.max(titleBottom, doc.y) + 6;
    doc.x = PAGE.left;
    doc.font("Fira").fontSize(10.5).fillColor(INK);
    doc.text(prompt, { width, characterSpacing: 0 });
    doc.moveDown(0.35);
    doc.font("Fira").fontSize(10).fillColor(INK);
    doc.text(`Your answer:  ${yours}`, { width, characterSpacing: 0 });
    doc.moveDown(0.15);
    doc.fillColor(CORRECT).text(`Correct answer:  ${correct}`, {
      width,
      characterSpacing: 0,
    });
    if (why) {
      doc.moveDown(0.3);
      doc.font("FiraBold").fontSize(8).fillColor(MUTED);
      doc.text("WHY", { width, characterSpacing: 0.7 });
      doc.moveDown(0.15);
      doc.font("Fira").fontSize(10).fillColor(INK);
      doc.text(why, { width, characterSpacing: 0 });
    }
    doc.moveDown(0.55);
    rule(doc);
  }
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
  writeDifficulty(doc, submission);
  writeTopics(doc, submission);
  writeReview(doc, submission);

  sectionLabel(doc, "COMPLETE ANSWER RECORD");
  doc.font("Fira").fontSize(10).fillColor(MUTED);
  doc.text(
    "Every question on this paper, in the order the student saw it, with all four choices, the submitted answer, and the correct answer.",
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
