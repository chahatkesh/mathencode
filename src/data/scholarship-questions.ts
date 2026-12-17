export type ScholarshipQuestionMath = {
  /** Prompt currently stored, before this math markup. */
  match: string;
  prompt: string;
  options: [string, string, string, string];
  explanation: string;
};

function question(
  match: string,
  prompt: string,
  options: [string, string, string, string],
  explanation: string,
): ScholarshipQuestionMath {
  return { match, prompt, options, explanation };
}

/**
 * Scholarship Test bank, with mathematics marked by `$...$`.
 * Option order matches the stored questions, so the correct choice stays put.
 */
export const scholarshipQuestionMath: ScholarshipQuestionMath[] = [
  question(
    "Which expression is equivalent to 3(2x - 4) + 5?",
    String.raw`Which expression is equivalent to $3(2x - 4) + 5$?`,
    [
      String.raw`$6x - 7$`,
      String.raw`$6x - 4$`,
      String.raw`$5x - 7$`,
      String.raw`$6x + 1$`,
    ],
    String.raw`Distribute $3$ to get $6x - 12$, then add $5$. The result is $6x - 7$.`,
  ),
  question(
    "Which value of x satisfies 2(x - 3) = 10?",
    String.raw`Which value of $x$ satisfies $2(x - 3) = 10$?`,
    [String.raw`$2$`, String.raw`$8$`, String.raw`$4$`, String.raw`$5$`],
    String.raw`Divide by $2$ to get $x - 3 = 5$, so $x = 8$.`,
  ),
  question(
    "What is the solution of the system x + y = 10 and x - y = 4?",
    String.raw`What is the solution of the system $x + y = 10$ and $x - y = 4$?`,
    [
      String.raw`$(3,\ 7)$`,
      String.raw`$(6,\ 4)$`,
      String.raw`$(7,\ 3)$`,
      String.raw`$(8,\ 2)$`,
    ],
    String.raw`Adding the equations gives $2x = 14$, so $x = 7$ and $y = 3$. Then $7 - 3 = 4$.`,
  ),
  question(
    "Which set of ordered pairs is a function?",
    "Which set of ordered pairs is a function?",
    [
      String.raw`$\{(1,\ 4),\ (2,\ 5),\ (1,\ 6)\}$`,
      String.raw`$\{(0,\ 1),\ (0,\ 2),\ (3,\ 4)\}$`,
      String.raw`$\{(2,\ 7),\ (2,\ 8),\ (9,\ 1)\}$`,
      String.raw`$\{(3,\ 1),\ (4,\ 2),\ (5,\ 2)\}$`,
    ],
    String.raw`A function assigns each input to one output. Only this set has no repeated $x$-value.`,
  ),
  question(
    "What is the slope of the line through (1, 2) and (5, 10)?",
    String.raw`What is the slope of the line through $(1,\ 2)$ and $(5,\ 10)$?`,
    [
      String.raw`$2$`,
      String.raw`$\dfrac{1}{2}$`,
      String.raw`$4$`,
      String.raw`$8$`,
    ],
    String.raw`Slope is $\dfrac{10 - 2}{5 - 1} = \dfrac{8}{4} = 2$.`,
  ),
  question(
    "A line has slope -1/2 and passes through (4, 1). Which equation describes it?",
    String.raw`A line has slope $-\dfrac{1}{2}$ and passes through $(4,\ 1)$. Which equation describes it?`,
    [
      String.raw`$y = -\left(\dfrac{1}{2}\right)x + 1$`,
      String.raw`$y = -\left(\dfrac{1}{2}\right)x + 3$`,
      String.raw`$y = \left(\dfrac{1}{2}\right)x - 1$`,
      String.raw`$y = -2x + 9$`,
    ],
    String.raw`Use $y - 1 = \left(-\dfrac{1}{2}\right)(x - 4)$. That simplifies to $y = -\left(\dfrac{1}{2}\right)x + 3$, and it gives $y = 1$ when $x = 4$.`,
  ),
  question(
    "Which function represents exponential decay?",
    "Which function represents exponential decay?",
    [
      String.raw`$y = 80(1.2)^{x}$`,
      String.raw`$y = 80 + 0.75x$`,
      String.raw`$y = 80(0.75)^{x}$`,
      String.raw`$y = 80x^{2}$`,
    ],
    String.raw`An exponential decay model has a constant base strictly between $0$ and $1$.`,
  ),
  question(
    "What is the vertex of y = (x - 4)^2 + 1?",
    String.raw`What is the vertex of $y = (x - 4)^{2} + 1$?`,
    [
      String.raw`$(-4,\ 1)$`,
      String.raw`$(4,\ -1)$`,
      String.raw`$(1,\ 4)$`,
      String.raw`$(4,\ 1)$`,
    ],
    String.raw`Vertex form $y = (x - h)^{2} + k$ has vertex $(h,\ k)$. Here that point is $(4,\ 1)$.`,
  ),
  question(
    "Hours studied and test scores rise together in a roughly straight pattern. Which association is this?",
    "Hours studied and test scores rise together in a roughly straight pattern. Which association is this?",
    [
      "Positive and linear",
      "Negative and linear",
      "Positive and quadratic",
      "No association",
    ],
    "Both quantities increase together, and a straight pattern is a positive linear association.",
  ),
  question(
    "For f(x) = -2x^3 + 5x, what happens to f(x) as x approaches infinity?",
    String.raw`For $f(x) = -2x^{3} + 5x$, what happens to $f(x)$ as $x$ approaches infinity?`,
    [
      "It increases without bound",
      "It decreases without bound",
      "It approaches 0",
      "It approaches 5",
    ],
    String.raw`The leading term $-2x^{3}$ has odd degree and a negative coefficient, so the right end goes down.`,
  ),
  question(
    "For x ≠ 1, the graph of y = (x^2 - 1)/(x - 1) has which feature?",
    String.raw`For $x \neq 1$, the graph of $y = \dfrac{x^{2} - 1}{x - 1}$ has which feature?`,
    [
      String.raw`A vertical asymptote at $x = 1$`,
      String.raw`A hole at $(1,\ 0)$`,
      String.raw`A hole at $(1,\ 2)$`,
      String.raw`A horizontal asymptote at $y = 2$`,
    ],
    String.raw`Cancel the common factor $x - 1$ to get $y = x + 1$. The original function is undefined at $x = 1$, where the simplified value is $2$.`,
  ),
  question(
    "Which line is a horizontal asymptote of y = (3x^2 + 1)/(x^2 - 4)?",
    String.raw`Which line is a horizontal asymptote of $y = \dfrac{3x^{2} + 1}{x^{2} - 4}$?`,
    [
      String.raw`$y = 0$`,
      String.raw`$y = \dfrac{1}{3}$`,
      String.raw`$x = 3$`,
      String.raw`$y = 3$`,
    ],
    String.raw`The degrees are equal, so the horizontal asymptote is the ratio of the leading coefficients, $\dfrac{3}{1} = 3$.`,
  ),
  question(
    "What is log base 2 of 32?",
    String.raw`What is $\log_{2} 32$?`,
    [String.raw`$5$`, String.raw`$4$`, String.raw`$8$`, String.raw`$16$`],
    String.raw`The logarithm asks for the exponent: $2^{5} = 32$.`,
  ),
  question(
    "In the model y = 500(1.04)^t, what does 1.04 mean?",
    String.raw`In the model $y = 500(1.04)^{t}$, what does $1.04$ mean?`,
    [
      "The quantity decreases by 4% each period",
      "The quantity increases by 4% each period",
      "The quantity increases by 4 units each period",
      "The quantity increases by 104% each period",
    ],
    String.raw`A growth factor of $1.04$ means each output is $4\%$ larger than the previous output.`,
  ),
  question(
    "What is sin(π/6)?",
    String.raw`What is $\sin\left(\dfrac{\pi}{6}\right)$?`,
    [
      String.raw`$0$`,
      String.raw`$\dfrac{\sqrt{2}}{2}$`,
      String.raw`$\dfrac{1}{2}$`,
      String.raw`$\dfrac{\sqrt{3}}{2}$`,
    ],
    String.raw`On the unit circle, the sine of $\dfrac{\pi}{6}$ is $\dfrac{1}{2}$.`,
  ),
  question(
    "What is the period of y = 3 cos(2x)?",
    String.raw`What is the period of $y = 3\,\cos(2x)$?`,
    [
      String.raw`$\dfrac{\pi}{2}$`,
      String.raw`$2\pi$`,
      String.raw`$4\pi$`,
      String.raw`$\pi$`,
    ],
    String.raw`The period of $\cos(bx)$ is $\dfrac{2\pi}{|b|}$. Here $b = 2$, so the period is $\pi$.`,
  ),
  question(
    "The parametric equations x = 2t and y = t + 1 are equivalent to which equation?",
    String.raw`The parametric equations $x = 2t$ and $y = t + 1$ are equivalent to which equation?`,
    [
      String.raw`$y = \left(\dfrac{1}{2}\right)x + 1$`,
      String.raw`$y = x + 1$`,
      String.raw`$y = 2x + 1$`,
      String.raw`$y = \dfrac{x}{2} - 1$`,
    ],
    String.raw`Solve the first equation for $t = \dfrac{x}{2}$ and substitute into $y = t + 1$.`,
  ),
  question(
    "A matrix has rows [1, 2] and [0, 1]. What is its product with the column vector (3, 4)?",
    String.raw`A matrix has rows $[1,\ 2]$ and $[0,\ 1]$. What is its product with the column vector $(3,\ 4)$?`,
    [
      String.raw`$(5,\ 4)$`,
      String.raw`$(11,\ 4)$`,
      String.raw`$(3,\ 10)$`,
      String.raw`$(11,\ 7)$`,
    ],
    String.raw`The first entry is $1(3) + 2(4) = 11$. The second entry is $0(3) + 1(4) = 4$.`,
  ),
  question(
    "What is lim (x → 2) of (x^2 - 4)/(x - 2)?",
    String.raw`What is $\displaystyle\lim_{x \to 2}\dfrac{x^{2} - 4}{x - 2}$?`,
    [
      String.raw`$0$`,
      String.raw`$2$`,
      String.raw`$4$`,
      "The limit does not exist",
    ],
    String.raw`Factor the numerator as $(x - 2)(x + 2)$. For $x \neq 2$ the expression is $x + 2$, which approaches $4$.`,
  ),
  question(
    "Why is f(x) = 1/x not continuous at x = 0?",
    String.raw`Why is $f(x) = \dfrac{1}{x}$ not continuous at $x = 0$?`,
    [
      String.raw`$f(0) = 0$`,
      String.raw`The limit as $x$ approaches $0$ is $0$`,
      String.raw`$f$ is a polynomial`,
      String.raw`$f(0)$ is not defined`,
    ],
    String.raw`Continuity at $0$ requires a function value there. Division by zero means $f(0)$ is not defined.`,
  ),
  question(
    "What is the derivative of 5x^4 - 3x?",
    String.raw`What is the derivative of $5x^{4} - 3x$?`,
    [
      String.raw`$20x^{3} - 3$`,
      String.raw`$5x^{3} - 3$`,
      String.raw`$20x^{3} - 3x$`,
      String.raw`$x^{5} - 3$`,
    ],
    String.raw`Differentiate term by term: $5(4x^{3}) - 3 = 20x^{3} - 3$.`,
  ),
  question(
    "What is the derivative of sin(x^2)?",
    String.raw`What is the derivative of $\sin(x^{2})$?`,
    [
      String.raw`$\cos(x^{2})$`,
      String.raw`$2x\,\cos(x^{2})$`,
      String.raw`$-2x\,\cos(x^{2})$`,
      String.raw`$2x\,\sin(x^{2})$`,
    ],
    String.raw`The chain rule multiplies $\cos(x^{2})$ by the derivative of the inside, which is $2x$.`,
  ),
  question(
    "What is the derivative of arctan(x)?",
    String.raw`What is the derivative of $\arctan(x)$?`,
    [
      String.raw`$\dfrac{1}{\sqrt{1 - x^{2}}}$`,
      String.raw`$-\dfrac{1}{1 + x^{2}}$`,
      String.raw`$\dfrac{1}{1 + x^{2}}$`,
      String.raw`$\dfrac{1}{1 + x}$`,
    ],
    String.raw`The derivative of $\arctan(x)$ is $\dfrac{1}{1 + x^{2}}$. The square-root formula belongs to $\arcsin(x)$.`,
  ),
  question(
    "A particle has velocity v(t) = 3t^2 - 12. For t > 0, when is the particle at rest?",
    String.raw`A particle has velocity $v(t) = 3t^{2} - 12$. For $t > 0$, when is the particle at rest?`,
    [
      String.raw`$t = 1$`,
      String.raw`$t = 3$`,
      String.raw`$t = 4$`,
      String.raw`$t = 2$`,
    ],
    String.raw`At rest means $v(t) = 0$. Then $3(t^{2} - 4) = 0$, so $t = 2$ is the positive solution.`,
  ),
  question(
    "What is the value of the integral from 0 to 2 of 3x^2 dx?",
    String.raw`What is the value of $\displaystyle\int_{0}^{2} 3x^{2}\,dx$?`,
    [String.raw`$8$`, String.raw`$4$`, String.raw`$6$`, String.raw`$12$`],
    String.raw`An antiderivative is $x^{3}$. Evaluate $2^{3} - 0^{3} = 8$.`,
  ),
  question(
    "Which function solves dy/dx = 2x with y(1) = 3?",
    String.raw`Which function solves $\dfrac{dy}{dx} = 2x$ with $y(1) = 3$?`,
    [
      String.raw`$y = x^{2} + 3$`,
      String.raw`$y = x^{2} + 2$`,
      String.raw`$y = 2x + 1$`,
      String.raw`$y = x^{2} + 1$`,
    ],
    String.raw`Antiderivatives have the form $y = x^{2} + C$. The condition $y(1) = 3$ gives $C = 2$.`,
  ),
  question(
    "What is the area between y = x and y = x^2 from x = 0 to x = 1?",
    String.raw`What is the area between $y = x$ and $y = x^{2}$ from $x = 0$ to $x = 1$?`,
    [
      String.raw`$\dfrac{1}{3}$`,
      String.raw`$\dfrac{1}{2}$`,
      String.raw`$\dfrac{1}{6}$`,
      String.raw`$1$`,
    ],
    String.raw`On $[0,\ 1]$, $y = x$ is above $y = x^{2}$. The integral of $x - x^{2}$ is $\dfrac{1}{2} - \dfrac{1}{3} = \dfrac{1}{6}$.`,
  ),
  question(
    "For x = cos(t) and y = sin(t), what is dy/dx at t = π/4?",
    String.raw`For $x = \cos(t)$ and $y = \sin(t)$, what is $\dfrac{dy}{dx}$ at $t = \dfrac{\pi}{4}$?`,
    [String.raw`$0$`, String.raw`$1$`, "Undefined", String.raw`$-1$`],
    String.raw`$\dfrac{dy}{dx} = \dfrac{\cos(t)}{-\sin(t)}$. At $t = \dfrac{\pi}{4}$ this ratio is $-1$. The unit circle also has tangent slope $-1$ there.`,
  ),
  question(
    "A particle moves by x = t^2 and y = t. What is its speed at t = 1?",
    String.raw`A particle moves by $x = t^{2}$ and $y = t$. What is its speed at $t = 1$?`,
    [
      String.raw`$\sqrt{5}$`,
      String.raw`$\sqrt{2}$`,
      String.raw`$\sqrt{3}$`,
      String.raw`$3$`,
    ],
    String.raw`The velocity components are $2t$ and $1$. At $t = 1$ the speed is $\sqrt{2^{2} + 1^{2}} = \sqrt{5}$.`,
  ),
  question(
    "What is the velocity vector of r(t) = <t, t^2> at t = 1?",
    String.raw`What is the velocity vector of $\mathbf{r}(t) = \langle t,\ t^{2} \rangle$ at $t = 1$?`,
    [
      String.raw`$\langle 1,\ 1 \rangle$`,
      String.raw`$\langle 1,\ 2 \rangle$`,
      String.raw`$\langle 2,\ 2 \rangle$`,
      String.raw`$\langle 1,\ 2t \rangle$`,
    ],
    String.raw`Differentiate componentwise to get $\langle 1,\ 2t \rangle$. At $t = 1$ the velocity is $\langle 1,\ 2 \rangle$.`,
  ),
  question(
    "What can be said about the series 1 + 1/4 + 1/9 + 1/16 + ...?",
    String.raw`What can be said about the series $1 + \dfrac{1}{4} + \dfrac{1}{9} + \dfrac{1}{16} + \cdots$?`,
    [
      "It diverges because its terms do not approach 0",
      "It diverges because it is geometric with ratio 1",
      "It converges",
      "It converges only when n is even",
    ],
    String.raw`The terms are $\dfrac{1}{n^{2}}$. This is a $p$-series with $p = 2$, and $p > 1$, so it converges.`,
  ),
  question(
    "For which x does 1 + (x/3) + (x/3)^2 + (x/3)^3 + ... converge?",
    String.raw`For which $x$ does $1 + \left(\dfrac{x}{3}\right) + \left(\dfrac{x}{3}\right)^{2} + \left(\dfrac{x}{3}\right)^{3} + \cdots$ converge?`,
    [
      String.raw`$|x| < 1$`,
      String.raw`$|x| > 3$`,
      String.raw`Only at $x = 3$`,
      String.raw`$|x| < 3$`,
    ],
    String.raw`This geometric series has ratio $\dfrac{x}{3}$. It converges exactly when $\left|\dfrac{x}{3}\right| < 1$.`,
  ),
  question(
    "Which expression is an antiderivative of x e^x?",
    String.raw`Which expression is an antiderivative of $xe^{x}$?`,
    [
      String.raw`$e^{x}(x - 1) + C$`,
      String.raw`$e^{x} + C$`,
      String.raw`$xe^{x} + C$`,
      String.raw`$e^{x}(x + 1) + C$`,
    ],
    String.raw`Integration by parts gives $xe^{x} - e^{x} + C$, which is $e^{x}(x - 1) + C$. Its derivative is $xe^{x}$.`,
  ),
  question(
    "What is the value of the improper integral from 1 to infinity of (1/x^2) dx?",
    String.raw`What is the value of the improper integral $\displaystyle\int_{1}^{\infty} \dfrac{1}{x^{2}}\,dx$?`,
    [
      String.raw`$0$`,
      String.raw`$1$`,
      String.raw`$2$`,
      "The integral diverges",
    ],
    String.raw`An antiderivative is $-\dfrac{1}{x}$. The limit as $b$ approaches infinity of $\left(-\dfrac{1}{b}\right) - \left(-\dfrac{1}{1}\right)$ is $1$.`,
  ),
  question(
    "What is the second derivative of r(t) = <t^3, sin(t)>?",
    String.raw`What is the second derivative of $\mathbf{r}(t) = \langle t^{3},\ \sin(t) \rangle$?`,
    [
      String.raw`$\langle 3t^{2},\ \cos(t) \rangle$`,
      String.raw`$\langle 6t,\ \sin(t) \rangle$`,
      String.raw`$\langle 6t,\ -\sin(t) \rangle$`,
      String.raw`$\langle t^{3},\ -\sin(t) \rangle$`,
    ],
    String.raw`The first derivative is $\langle 3t^{2},\ \cos(t) \rangle$. Differentiating again gives $\langle 6t,\ -\sin(t) \rangle$.`,
  ),
];
