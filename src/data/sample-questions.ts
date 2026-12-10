export type SampleQuestion = {
  topic: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
};

export const SAMPLE_QUESTIONS: SampleQuestion[] = [
  {
    topic: "Algebra",
    prompt: "Solve 7x − 4 = 24.",
    options: ["x = 4", "x = 20/7", "x = 28", "x = −4"],
    correctIndex: 0,
    explanation: "7x = 28, so x = 4.",
  },
  {
    topic: "Algebra",
    prompt: "What are the solutions of x² − 7x + 12 = 0?",
    options: [
      "x = −3 and x = −4",
      "x = 3 and x = 4",
      "x = 2 and x = 6",
      "x = 1 and x = 12",
    ],
    correctIndex: 1,
    explanation: "(x − 3)(x − 4) = 0.",
  },
  {
    topic: "Functions",
    prompt: "If f(x) = 2x² + x − 3, what is f(−2)?",
    options: ["−1", "7", "3", "−13"],
    correctIndex: 2,
    explanation: "2(4) + (−2) − 3 = 3.",
  },
  {
    topic: "Logs",
    prompt: "What is log₂ 16?",
    options: ["8", "32", "2", "4"],
    correctIndex: 3,
    explanation: "2⁴ = 16.",
  },
  {
    topic: "Trig",
    prompt: "What is cos(π/6)?",
    options: ["1/2", "√3/2", "√2/2", "1"],
    correctIndex: 1,
    explanation: "Unit circle value.",
  },
  {
    topic: "Limits",
    prompt: "Find the limit of (x² − 16)/(x − 4) as x → 4.",
    options: ["0", "4", "8", "It does not exist"],
    correctIndex: 2,
    explanation: "Simplifies to x + 4, which is 8 at x = 4.",
  },
];
