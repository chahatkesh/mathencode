import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_PAPER,
  PAPER_SIZE,
  applyOptionOrder,
  drawPaper,
  isOptionOrder,
  paperSize,
  poolGap,
  resolvePaper,
  shuffleOptionOrder,
  difficultyScores,
  topicDetails,
  topicScores,
} from "./test-paper";

function randomBelow(seed: number) {
  let state = seed;
  return (exclusive: number) => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    const unit = ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    return Math.floor(unit * exclusive);
  };
}

function bank() {
  const questions = [];
  let number = 0;
  for (const slot of DEFAULT_PAPER) {
    for (let extra = 0; extra < slot.count + 2; extra += 1) {
      number += 1;
      questions.push({
        code: `Q-${number}`,
        topic: slot.topic,
        difficulty: slot.difficulty,
        prompt: `Question ${number}`,
      });
    }
  }
  return questions;
}

test("the default paper is 20 questions and a full bank can fill it", () => {
  const questions = bank();
  assert.equal(PAPER_SIZE, 20);
  assert.equal(paperSize(DEFAULT_PAPER), 20);
  assert.equal(poolGap(questions), null);
  assert.match(
    poolGap(questions, [
      { topic: "Algebra & equations", difficulty: "Easy", count: 99 },
    ]) ?? "",
    /Algebra & equations \(Easy\)/,
  );
});

test("a missing plan uses the default paper and an empty plan stays empty", () => {
  assert.equal(paperSize(resolvePaper(undefined)), PAPER_SIZE);
  assert.equal(paperSize(resolvePaper([])), 0);
  assert.deepEqual(
    resolvePaper([{ topic: "  ", difficulty: "Easy", count: 2 }]),
    [],
  );
  assert.deepEqual(
    resolvePaper([
      { topic: "Trigonometry", difficulty: "Hard", count: 1 },
      { topic: "Algebra & equations", difficulty: "Easy", count: 2 },
    ]).map((slot) => slot.topic),
    ["Algebra & equations", "Trigonometry"],
  );
});

test("a paper draws the plan, easy then medium then hard", () => {
  const questions = bank();
  const paper = drawPaper(questions, randomBelow(11));
  assert.equal(paper.length, PAPER_SIZE);
  const ranks = paper.map((question) => question.difficulty);
  const easy = ranks.lastIndexOf("Easy");
  const medium = ranks.indexOf("Medium");
  const hard = ranks.indexOf("Hard");
  assert.ok(easy >= 0 && easy < medium && medium < hard);
  assert.equal(
    ranks.filter((difficulty) => difficulty === "Easy").length,
    DEFAULT_PAPER.filter((slot) => slot.difficulty === "Easy").reduce(
      (total, slot) => total + slot.count,
      0,
    ),
  );
  for (const slot of DEFAULT_PAPER) {
    const drawn = paper.filter(
      (question) =>
        question.topic === slot.topic &&
        question.difficulty === slot.difficulty,
    );
    assert.equal(drawn.length, slot.count, `${slot.topic} ${slot.difficulty}`);
  }
  const again = drawPaper(questions, randomBelow(11));
  assert.deepEqual(
    again.map((question) => question.code),
    paper.map((question) => question.code),
  );
  const other = drawPaper(questions, randomBelow(99));
  assert.notDeepEqual(
    other.map((question) => question.code),
    paper.map((question) => question.code),
  );
});

test("a saved plan replaces the default draw", () => {
  const questions = bank();
  const plan = [
    { topic: "Trigonometry", difficulty: "Hard" as const, count: 2 },
  ];
  const paper = drawPaper(questions, randomBelow(3), plan);
  assert.equal(paper.length, 2);
  assert.ok(
    paper.every(
      (question) =>
        question.topic === "Trigonometry" && question.difficulty === "Hard",
    ),
  );
});

test("shuffled options keep the correct choice", () => {
  const options = ["one", "two", "three", "four"];
  const order = shuffleOptionOrder(randomBelow(4));
  assert.equal(isOptionOrder(order), true);
  const shown = applyOptionOrder(options, order, 2);
  assert.equal(shown.options[shown.correctIndex], "three");
  assert.deepEqual([...shown.options].sort(), [...options].sort());
});

test("topic scores follow the topic order", () => {
  const scores = topicScores([
    { topic: "Trigonometry", isCorrect: true },
    { topic: "Algebra & equations", isCorrect: false },
    { topic: "Algebra & equations", isCorrect: true },
    { topic: "Trigonometry", isCorrect: false },
  ]);
  assert.deepEqual(scores, [
    { topic: "Algebra & equations", correct: 1, total: 2 },
    { topic: "Trigonometry", correct: 1, total: 2 },
  ]);
  assert.deepEqual(
    difficultyScores(
      scores.map(() => ({ difficulty: "Easy", isCorrect: true })),
    ),
    [{ difficulty: "Easy", correct: 2, total: 2 }],
  );
});

test("topic details keep difficulty counts inside each topic", () => {
  const details = topicDetails([
    { topic: "Algebra & equations", difficulty: "Easy", isCorrect: true },
    { topic: "Algebra & equations", difficulty: "Medium", isCorrect: false },
    { topic: "Trigonometry", difficulty: "Hard", isCorrect: true },
  ]);
  assert.equal(details[0]?.percentage, 50);
  assert.deepEqual(details[0]?.difficulties, [
    { difficulty: "Easy", correct: 1, total: 1 },
    { difficulty: "Medium", correct: 0, total: 1 },
  ]);
  assert.equal(details[1]?.percentage, 100);
});
