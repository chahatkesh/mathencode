import type { ReactNode } from "react";

function BoardGrid({ stroke }: { stroke: string }) {
  return (
    <g stroke={stroke} strokeWidth="1">
      {Array.from({ length: 18 }, (_, step) => (
        <line key={`v${step}`} x1={step * 28} y1="0" x2={step * 28} y2="360" />
      ))}
      {Array.from({ length: 14 }, (_, step) => (
        <line key={`h${step}`} x1="0" y1={step * 28} x2="480" y2={step * 28} />
      ))}
    </g>
  );
}

function Board({
  fill,
  label,
  children,
}: {
  fill: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 480 360"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label}
    >
      <rect width="480" height="360" fill={fill} />
      {children}
    </svg>
  );
}

export function CareerTeachArt() {
  return (
    <Board fill="#1f2126" label="A live math class on a dark plotting board">
      <BoardGrid stroke="#33363e" />
      <defs>
        <linearGradient id="career-teach-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ff6700" stopOpacity="0.38" />
          <stop offset="1" stopColor="#ff6700" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M70 280 C 150 278, 190 230, 240 176 S 330 70, 450 48 L450 300 L70 300 Z"
        fill="url(#career-teach-area)"
      />
      <path
        d="M40 280 C 120 280, 160 278, 210 250 C 250 228, 270 176, 310 132 S 390 70, 460 52"
        fill="none"
        stroke="#f3ede4"
        strokeWidth="2.8"
      />
      <line
        x1="250"
        y1="300"
        x2="390"
        y2="40"
        stroke="#ff7a50"
        strokeWidth="2.2"
        strokeDasharray="7 7"
      />
      <circle
        cx="310"
        cy="132"
        r="7"
        fill="#1f2126"
        stroke="#ff7a50"
        strokeWidth="3"
      />
      <text x="48" y="168" fontSize="22" fill="#f3ede4">
        f′(x)
      </text>
      <text x="330" y="250" fontSize="20" fill="#f3ede4">
        ∫ f(x) dx
      </text>
    </Board>
  );
}

export function CareerStudyArt() {
  return (
    <Board fill="#dbe7f7" label="A plotting board for a small math cohort">
      <BoardGrid stroke="#c5d6ee" />
      <line
        x1="36"
        y1="250"
        x2="450"
        y2="250"
        stroke="#7e8ba3"
        strokeWidth="1.2"
      />
      <line
        x1="90"
        y1="28"
        x2="90"
        y2="332"
        stroke="#7e8ba3"
        strokeWidth="1.2"
      />
      <path
        d="M70 250 C 140 250, 160 120, 230 120 S 320 250, 420 90"
        fill="none"
        stroke="#23252b"
        strokeWidth="2.8"
      />
      <line
        x1="120"
        y1="300"
        x2="430"
        y2="70"
        stroke="#ff6700"
        strokeWidth="2.4"
      />
      <circle
        cx="214"
        cy="168"
        r="6.5"
        fill="#fff"
        stroke="#ff6700"
        strokeWidth="3"
      />
      <text x="250" y="210" fontSize="18" fontStyle="italic" fill="#23252b">
        y = mx + b
      </text>
      <text x="112" y="86" fontSize="16" fill="#3c64a6">
        small cohort
      </text>
    </Board>
  );
}
