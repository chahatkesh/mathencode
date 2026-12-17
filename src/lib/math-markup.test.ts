import assert from "node:assert/strict";
import test from "node:test";
import katex from "katex";
import { scholarshipQuestionMath } from "~/data/scholarship-questions";
import { readableMath, splitMath } from "./math-markup";

test("plain sentences stay plain", () => {
  assert.equal(readableMath("Positive and linear"), "Positive and linear");
  assert.equal(readableMath("Cost is \\$4"), "Cost is $4");
  assert.equal(readableMath("An open $ stays"), "An open $ stays");
});

test("common scholarship notation reads cleanly", () => {
  assert.equal(
    readableMath(String.raw`What is $\sin\left(\dfrac{\pi}{6}\right)$?`),
    "What is sin(π/6)?",
  );
  assert.equal(
    readableMath(
      String.raw`$\displaystyle\lim_{x \to 2}\dfrac{x^{2} - 4}{x - 2}$`,
    ),
    "lim (x → 2) (x² - 4)/(x - 2)",
  );
  assert.equal(
    readableMath(String.raw`$\displaystyle\int_{0}^{2} 3x^{2}\,dx$`),
    "∫ from 0 to 2 of 3x² dx",
  );
  assert.equal(
    readableMath(String.raw`$\mathbf{r}(t) = \langle t,\ t^{2} \rangle$`),
    "r(t) = <t, t²>",
  );
  assert.equal(readableMath(String.raw`$\log_{2} 32$`), "log₂ 32");
  assert.equal(
    readableMath(String.raw`$\sqrt{2^{2} + 1^{2}} = \sqrt{5}$`),
    "√(2² + 1²) = √5",
  );
});

test("every scholarship expression typesets", () => {
  assert.equal(scholarshipQuestionMath.length, 35);
  for (const question of scholarshipQuestionMath) {
    const fields = [question.prompt, ...question.options, question.explanation];
    for (const field of fields) {
      for (const segment of splitMath(field)) {
        if (segment.type !== "math") continue;
        const html = katex.renderToString(segment.value, {
          throwOnError: true,
          strict: "ignore",
          trust: false,
        });
        assert.equal(html.includes("katex-error"), false, segment.value);
      }
      const plain = readableMath(field);
      assert.equal(plain.includes("\\"), false, `${field} -> ${plain}`);
      assert.equal(plain.includes("$"), false, `${field} -> ${plain}`);
      assert.doesNotMatch(
        plain,
        /\b(frac|dfrac|tfrac|sqrt|langle|rangle|infty|cdots|displaystyle|mathbf)\b/,
        plain,
      );
    }
  }
});
