import katex from "katex";
import "katex/dist/katex.min.css";
import { normalizeScriptMath, splitMath } from "~/lib/math-markup";
import "~/styles/math.css";

function renderMath(value: string, display: boolean) {
  return katex.renderToString(normalizeScriptMath(value), {
    throwOnError: false,
    displayMode: display,
    output: "htmlAndMathml",
    strict: "ignore",
    trust: false,
  });
}

export function MathText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const segments = splitMath(text);
  const classes = ["math-text", className].filter(Boolean).join(" ");

  return (
    <span className={classes}>
      {segments.map((segment, index) => {
        if (segment.type === "text") {
          return <span key={index}>{segment.value}</span>;
        }
        return (
          <span
            key={index}
            className={segment.display ? "math-display" : undefined}
            dangerouslySetInnerHTML={{
              __html: renderMath(segment.value, segment.display),
            }}
          />
        );
      })}
    </span>
  );
}
