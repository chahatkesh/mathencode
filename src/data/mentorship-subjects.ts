export const MENTORSHIP_SUBJECTS = [
  "Math",
  "Science",
  "Coding",
  "English & writing",
  "Languages",
  "Test prep",
  "Music",
  "Art & design",
  "Something else",
] as const;

export type MentorshipSubject = (typeof MENTORSHIP_SUBJECTS)[number];

export const mentorshipSubjectCards: {
  id: MentorshipSubject;
  title: string;
  text: string;
  mark: string;
  tone: "peach" | "sky" | "lime" | "pink" | "sand" | "plain";
  badge?: string;
}[] = [
  {
    id: "Math",
    title: "Math",
    text: "Any grade and any board. AP, SAT, IB, IGCSE, CBSE, or help with school homework.",
    mark: "∑",
    tone: "peach",
    badge: "Taught by Chirag",
  },
  {
    id: "Science",
    title: "Science",
    text: "Physics, chemistry and biology, from middle school up to AP and IB.",
    mark: "⚛",
    tone: "sky",
  },
  {
    id: "Coding",
    title: "Coding & computer science",
    text: "Python, Java, web basics, and AP Computer Science.",
    mark: "</>",
    tone: "lime",
  },
  {
    id: "English & writing",
    title: "English & writing",
    text: "Reading, grammar, school essays, and college application essays.",
    mark: "Aa",
    tone: "pink",
  },
  {
    id: "Languages",
    title: "Languages",
    text: "Spanish, French, Hindi and more, for school or for speaking.",
    mark: "文",
    tone: "sky",
  },
  {
    id: "Test prep",
    title: "Test prep",
    text: "SAT, ACT, PSAT and AP exams, with a plan built to the test date.",
    mark: "✓",
    tone: "sand",
  },
  {
    id: "Music",
    title: "Music",
    text: "Piano, guitar, vocals and music theory, for beginners or students preparing for grade exams.",
    mark: "♪",
    tone: "pink",
  },
  {
    id: "Art & design",
    title: "Art & design",
    text: "Drawing, painting, and digital art for fun or for a portfolio.",
    mark: "✎",
    tone: "sand",
  },
  {
    id: "Something else",
    title: "Something else",
    text: "Not listed? Tell us what it is, and we'll tell you honestly if we can help.",
    mark: "+",
    tone: "plain",
  },
];
