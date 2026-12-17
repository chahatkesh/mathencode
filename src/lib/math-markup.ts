export type MathSegment =
  | { type: "text"; value: string }
  | { type: "math"; value: string; display: boolean };

const SUPER: Record<string, string> = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  "-": "⁻",
};

const SUB: Record<string, string> = {
  "0": "₀",
  "1": "₁",
  "2": "₂",
  "3": "₃",
  "4": "₄",
  "5": "₅",
  "6": "₆",
  "7": "₇",
  "8": "₈",
  "9": "₉",
};

const SYMBOLS: Record<string, string> = {
  pi: "π",
  infty: "∞",
  cdots: "...",
  ldots: "...",
  dots: "...",
  times: "×",
  cdot: "·",
  pm: "±",
  mp: "∓",
  le: "≤",
  leq: "≤",
  ge: "≥",
  geq: "≥",
  neq: "≠",
  ne: "≠",
  to: "→",
  rightarrow: "→",
  langle: "<",
  rangle: ">",
  theta: "θ",
  sin: "sin",
  cos: "cos",
  tan: "tan",
  log: "log",
  ln: "ln",
  arctan: "arctan",
  arcsin: "arcsin",
  "{": "{",
  "}": "}",
  "%": "%",
  "|": "|",
};

const SCRIPT_FRACTION: Record<string, string> = {
  dfrac: "frac",
  cfrac: "frac",
  displaystyle: "",
};

/**
 * Use text-style fractions inside superscripts and subscripts.
 * A display fraction there is full size, so its denominator falls onto the baseline.
 */
export function normalizeScriptMath(source: string) {
  let index = 0;
  let out = "";
  const stack: Array<"script" | "group"> = [];

  function inScript() {
    return stack.includes("script");
  }

  function readCommand() {
    const start = index;
    index += 1;
    if (index >= source.length) return source.slice(start);
    if (/[a-zA-Z]/.test(source[index])) {
      while (index < source.length && /[a-zA-Z]/.test(source[index])) {
        index += 1;
      }
      return source.slice(start, index);
    }
    index += 1;
    return source.slice(start, index);
  }

  while (index < source.length) {
    const char = source[index];

    if (
      (char === "^" || char === "_") &&
      source[index + 1] === "\\" &&
      !inScript()
    ) {
      out += char;
      index += 1;
      const command = readCommand();
      const name = command.slice(1);
      if (name in SCRIPT_FRACTION) {
        const replacement = SCRIPT_FRACTION[name];
        if (replacement) out += `\\${replacement}`;
      } else {
        out += command;
      }
      continue;
    }

    if ((char === "^" || char === "_") && source[index + 1] === "{") {
      out += char + "{";
      stack.push("script");
      index += 2;
      continue;
    }

    if (char === "\\") {
      const command = readCommand();
      const name = command.slice(1);
      if (inScript() && name in SCRIPT_FRACTION) {
        const replacement = SCRIPT_FRACTION[name];
        if (replacement) out += `\\${replacement}`;
        continue;
      }
      out += command;
      continue;
    }

    if (char === "{") {
      stack.push("group");
      out += char;
      index += 1;
      continue;
    }

    if (char === "}") {
      stack.pop();
      out += char;
      index += 1;
      continue;
    }

    out += char;
    index += 1;
  }

  return out;
}

/** Split prose that wraps mathematics in `$...$` or `$$...$$`. */
export function splitMath(source: string): MathSegment[] {
  const segments: MathSegment[] = [];
  let text = "";
  let index = 0;

  function pushText() {
    if (!text) return;
    segments.push({ type: "text", value: text });
    text = "";
  }

  while (index < source.length) {
    if (source[index] === "\\" && source[index + 1] === "$") {
      text += "$";
      index += 2;
      continue;
    }

    if (source[index] !== "$") {
      text += source[index];
      index += 1;
      continue;
    }

    const display = source[index + 1] === "$";
    const delimiter = display ? "$$" : "$";
    const start = index + delimiter.length;
    const end = source.indexOf(delimiter, start);
    if (end === -1) {
      text += "$";
      index += 1;
      continue;
    }

    pushText();
    const value = source.slice(start, end);
    if (value.trim()) {
      segments.push({ type: "math", value, display });
    }
    index = end + delimiter.length;
  }

  pushText();
  return segments;
}

export function containsMath(source: string) {
  return splitMath(source).some((segment) => segment.type === "math");
}

function scriptOf(body: string, map: Record<string, string>, mark: "^" | "_") {
  const chars = [...body];
  if (chars.length > 0 && chars.every((char) => map[char])) {
    return chars.map((char) => map[char]).join("");
  }
  return body.length === 1 ? `${mark}${body}` : `${mark}(${body})`;
}

function wrapFactor(value: string) {
  if (/^[0-9A-Za-zπ√∞.][0-9A-Za-zπ√∞.⁰¹²³⁴⁵⁶⁷⁸⁹⁻]*$/.test(value)) {
    return value;
  }
  if (/^[|(√]/.test(value)) return value;
  if (/[+\-−/]|\s/.test(value)) return `(${value})`;
  return value;
}

/** Linear reading of one TeX fragment, for reports that cannot draw math. */
function renderTex(source: string) {
  let index = 0;
  let out = "";

  function readCommand() {
    index += 1;
    if (index >= source.length) return "";
    if (/[a-zA-Z]/.test(source[index])) {
      const start = index;
      while (index < source.length && /[a-zA-Z]/.test(source[index])) {
        index += 1;
      }
      return source.slice(start, index);
    }
    const symbol = source[index];
    index += 1;
    return symbol;
  }

  function readGroup() {
    if (source[index] !== "{") {
      if (index >= source.length) return "";
      if (source[index] === "\\") {
        const name = readCommand();
        return SYMBOLS[name] ?? name;
      }
      const char = source[index];
      index += 1;
      return char;
    }

    index += 1;
    let depth = 1;
    let inner = "";
    while (index < source.length && depth > 0) {
      if (source[index] === "{") depth += 1;
      else if (source[index] === "}") {
        depth -= 1;
        if (depth === 0) {
          index += 1;
          break;
        }
      }
      if (depth > 0) {
        inner += source[index];
        index += 1;
      }
    }
    return renderTex(inner);
  }

  function readScriptBody() {
    if (source[index] === "{") return readGroup();
    if (index >= source.length) return "";
    if (source[index] === "\\") {
      const name = readCommand();
      return SYMBOLS[name] ?? name;
    }
    const char = source[index];
    index += 1;
    return char;
  }

  while (index < source.length) {
    const char = source[index];
    if (char === "\\") {
      const name = readCommand();
      if (name === "frac" || name === "dfrac" || name === "tfrac") {
        const numerator = wrapFactor(readGroup());
        const denominator = wrapFactor(readGroup());
        out += `${numerator}/${denominator}`;
        continue;
      }
      if (name === "sqrt") {
        const body = readGroup();
        out += /^[0-9A-Za-zπ.⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+$/.test(body)
          ? `√${body}`
          : `√(${body})`;
        continue;
      }
      if (name === "lim") {
        let below = "";
        if (source[index] === "_") {
          index += 1;
          below = readScriptBody();
        }
        out += below ? `lim (${below}) ` : "lim ";
        continue;
      }
      if (name === "int") {
        let below = "";
        let above = "";
        if (source[index] === "_") {
          index += 1;
          below = readScriptBody();
        }
        if (source[index] === "^") {
          index += 1;
          above = readScriptBody();
        }
        out += below || above ? `∫ from ${below} to ${above} of ` : "∫ ";
        continue;
      }
      if (name === "left" || name === "right") {
        if (source[index] === "\\") {
          const delimiter = readCommand();
          out += SYMBOLS[delimiter] ?? "";
        } else if (source[index] && source[index] !== ".") {
          out += source[index];
          index += 1;
        } else if (source[index] === ".") {
          index += 1;
        }
        continue;
      }
      if (
        name === "text" ||
        name === "mathbf" ||
        name === "mathrm" ||
        name === "operatorname"
      ) {
        out += readGroup();
        continue;
      }
      if (
        name === "displaystyle" ||
        name === "textstyle" ||
        name === "limits" ||
        name === "nolimits"
      ) {
        continue;
      }
      if (
        name === " " ||
        name === "," ||
        name === ";" ||
        name === ":" ||
        name === "!" ||
        name === "quad" ||
        name === "qquad"
      ) {
        out += " ";
        continue;
      }
      out += SYMBOLS[name] ?? name;
      continue;
    }

    if (char === "{") {
      out += readGroup();
      continue;
    }
    if (char === "}") {
      index += 1;
      continue;
    }
    if (char === "^" || char === "_") {
      index += 1;
      const body = readScriptBody();
      out += scriptOf(body, char === "^" ? SUPER : SUB, char);
      continue;
    }
    if (char === " " || char === "\n" || char === "\t") {
      out += " ";
      index += 1;
      continue;
    }
    out += char;
    index += 1;
  }

  return out;
}

function tidyPlainMath(value: string) {
  return value
    .replace(/[ \t]+\n/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/<([^<>]+)>/g, (_, inner: string) => `<${inner.trim()}>`)
    .replace(/ +([),])/g, "$1")
    .trim();
}

/** Readable prose for PDFs and compact labels. Unmarked text is unchanged. */
export function readableMath(source: string) {
  return tidyPlainMath(
    splitMath(source)
      .map((segment) =>
        segment.type === "text" ? segment.value : renderTex(segment.value),
      )
      .join(""),
  );
}
