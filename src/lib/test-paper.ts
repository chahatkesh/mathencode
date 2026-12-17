export const TOPICS = [
  "Algebra & equations",
  "Functions & graphs",
  "Exponents & logs",
  "Trigonometry",
  "Polynomials & rational functions",
  "Rates of change & limits",
] as const;

export const DIFFICULTIES = ["Easy", "Medium", "Hard"] as const;

export type Topic = (typeof TOPICS)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];

export type PaperSlot = {
  topic: string;
  difficulty: Difficulty;
  count: number;
};

/** How many questions one paper draws from each topic and difficulty. */
export const DEFAULT_PAPER: readonly PaperSlot[] = [
  { topic: "Algebra & equations", difficulty: "Easy", count: 2 },
  { topic: "Algebra & equations", difficulty: "Medium", count: 2 },
  { topic: "Functions & graphs", difficulty: "Easy", count: 1 },
  { topic: "Functions & graphs", difficulty: "Medium", count: 3 },
  { topic: "Exponents & logs", difficulty: "Easy", count: 1 },
  { topic: "Exponents & logs", difficulty: "Medium", count: 1 },
  { topic: "Exponents & logs", difficulty: "Hard", count: 1 },
  { topic: "Trigonometry", difficulty: "Easy", count: 1 },
  { topic: "Trigonometry", difficulty: "Medium", count: 2 },
  { topic: "Trigonometry", difficulty: "Hard", count: 1 },
  { topic: "Polynomials & rational functions", difficulty: "Medium", count: 1 },
  { topic: "Polynomials & rational functions", difficulty: "Hard", count: 1 },
  { topic: "Rates of change & limits", difficulty: "Medium", count: 2 },
  { topic: "Rates of change & limits", difficulty: "Hard", count: 1 },
];

export function paperSize(plan: readonly PaperSlot[]) {
  return plan.reduce((total, slot) => total + slot.count, 0);
}

export const PAPER_SIZE = paperSize(DEFAULT_PAPER);

export function paperCount(
  plan: readonly PaperSlot[],
  topic: string,
  difficulty: string,
) {
  return (
    plan.find((slot) => slot.topic === topic && slot.difficulty === difficulty)
      ?.count ?? 0
  );
}

/** A missing plan uses the built-in paper. A stored array is used as saved. */
export function resolvePaper(value: unknown): PaperSlot[] {
  if (!Array.isArray(value)) return DEFAULT_PAPER.map((slot) => ({ ...slot }));
  const slots: PaperSlot[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as {
      topic?: unknown;
      difficulty?: unknown;
      count?: unknown;
    };
    const topic = typeof record.topic === "string" ? record.topic.trim() : "";
    const count = Number(record.count);
    if (!topic || !isDifficulty(record.difficulty)) continue;
    if (!Number.isInteger(count) || count < 1) continue;
    slots.push({ topic, difficulty: record.difficulty, count });
  }
  return slots.sort((left, right) => {
    const leftTopic = TOPICS.indexOf(left.topic as Topic);
    const rightTopic = TOPICS.indexOf(right.topic as Topic);
    const topicOrder =
      (leftTopic === -1 ? TOPICS.length : leftTopic) -
      (rightTopic === -1 ? TOPICS.length : rightTopic);
    if (topicOrder !== 0) return topicOrder;
    return (
      DIFFICULTIES.indexOf(left.difficulty) -
      DIFFICULTIES.indexOf(right.difficulty)
    );
  });
}

export function isTopic(value: unknown): value is Topic {
  return typeof value === "string" && TOPICS.some((topic) => topic === value);
}

export function isDifficulty(value: unknown): value is Difficulty {
  return (
    typeof value === "string" &&
    DIFFICULTIES.some((difficulty) => difficulty === value)
  );
}

export type TaggedQuestion = {
  topic?: string;
  difficulty?: string;
};

/** Why the bank cannot build a paper, or null when every slot can be filled. */
export function poolGap(
  questions: readonly TaggedQuestion[],
  plan: readonly PaperSlot[] = DEFAULT_PAPER,
) {
  for (const slot of plan) {
    const have = questions.filter(
      (question) =>
        question.topic === slot.topic &&
        question.difficulty === slot.difficulty,
    ).length;
    if (have < slot.count) {
      return `${slot.topic} (${slot.difficulty}) needs ${slot.count} questions in the bank and has ${have}.`;
    }
  }
  return null;
}

function shuffle<T>(
  items: readonly T[],
  randomBelow: (exclusive: number) => number,
) {
  const next = [...items];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = randomBelow(index + 1);
    const current = next[index];
    next[index] = next[swap] as T;
    next[swap] = current as T;
  }
  return next;
}

/**
 * Draw one paper: the planned count from each topic and difficulty,
 * then easy questions, then medium, then hard. Order inside a difficulty is shuffled.
 */
export function drawPaper<T extends TaggedQuestion>(
  questions: readonly T[],
  randomBelow: (exclusive: number) => number,
  plan: readonly PaperSlot[] = DEFAULT_PAPER,
) {
  const picked: T[] = [];
  for (const slot of plan) {
    const pool = questions.filter(
      (question) =>
        question.topic === slot.topic &&
        question.difficulty === slot.difficulty,
    );
    picked.push(...shuffle(pool, randomBelow).slice(0, slot.count));
  }
  const byDifficulty = DIFFICULTIES.map((difficulty) =>
    shuffle(
      picked.filter((question) => question.difficulty === difficulty),
      randomBelow,
    ),
  );
  return byDifficulty.flat();
}

/** Fisher–Yates of the original option indexes, so the correct choice can be tracked. */
export function shuffleOptionOrder(
  randomBelow: (exclusive: number) => number,
): [number, number, number, number] {
  return shuffle([0, 1, 2, 3], randomBelow) as [number, number, number, number];
}

export function isOptionOrder(
  value: unknown,
): value is [number, number, number, number] {
  if (!Array.isArray(value) || value.length !== 4) return false;
  const indexes = value.map((item) => Number(item));
  return (
    indexes.every((item) => Number.isInteger(item) && item >= 0 && item <= 3) &&
    new Set(indexes).size === 4
  );
}

export function applyOptionOrder(
  options: readonly string[],
  order: readonly number[],
  correctIndex: number,
) {
  return {
    options: order.map((index) => options[index] ?? ""),
    correctIndex: order.indexOf(correctIndex),
  };
}

export type TopicScore = {
  topic: string;
  correct: number;
  total: number;
};

export type DifficultyScore = {
  difficulty: Difficulty;
  correct: number;
  total: number;
};

export type TopicDetail = TopicScore & {
  percentage: number;
  difficulties: DifficultyScore[];
};

export function topicScores(
  questions: readonly { topic?: string; isCorrect: boolean }[],
): TopicScore[] {
  const present = new Set(
    questions
      .map((question) => question.topic?.trim() ?? "")
      .filter((topic) => topic.length > 0),
  );
  const ordered = [
    ...TOPICS.filter((topic) => present.has(topic)),
    ...[...present].filter((topic) => !isTopic(topic)),
  ];
  return ordered.map((topic) => {
    const group = questions.filter((question) => question.topic === topic);
    return {
      topic,
      correct: group.filter((question) => question.isCorrect).length,
      total: group.length,
    };
  });
}

export function difficultyScores(
  questions: readonly { difficulty?: string; isCorrect: boolean }[],
): DifficultyScore[] {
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

export function topicDetails(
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
