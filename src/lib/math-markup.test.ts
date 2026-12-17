import assert from "node:assert/strict";
import test from "node:test";
import { normalizeScriptMath, readableMath } from "./math-markup";

test("display fractions inside scripts use text style", () => {
  assert.equal(
    normalizeScriptMath(String.raw`64^{-\dfrac{5}{6}}`),
    String.raw`64^{-\frac{5}{6}}`,
  );
  assert.equal(
    normalizeScriptMath(String.raw`\dfrac{5}{6}`),
    String.raw`\dfrac{5}{6}`,
  );
  assert.equal(
    normalizeScriptMath(String.raw`x^{a^{\cfrac{1}{2}}}+\dfrac{3}{4}`),
    String.raw`x^{a^{\frac{1}{2}}}+\dfrac{3}{4}`,
  );
  assert.equal(
    normalizeScriptMath(String.raw`^{\displaystyle\frac{1}{2}}`),
    String.raw`^{\frac{1}{2}}`,
  );
  assert.equal(
    normalizeScriptMath(String.raw`^\dfrac{1}{2}`),
    String.raw`^\frac{1}{2}`,
  );
});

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
