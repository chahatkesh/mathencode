import type { ReactNode } from "react";

type CourseArtSource = {
  slug?: string;
  title: string;
};

export type CourseArtKind =
  "ab" | "precalc" | "bc" | "algebra" | "sat" | "generic";

function courseLabel(course: CourseArtSource) {
  return `${course.slug ?? ""} ${course.title}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function courseArtKind(course: CourseArtSource): CourseArtKind {
  const label = courseLabel(course);
  if (label.includes("calculus bc")) return "bc";
  if (label.includes("calculus ab")) return "ab";
  if (label.includes("precalculus")) return "precalc";
  if (label.includes("algebra")) return "algebra";
  if (/(^| )sat( |$)/.test(label)) return "sat";
  return "generic";
}

function PlotGrid({ stroke }: { stroke: string }) {
  return (
    <g stroke={stroke} strokeWidth="1">
      {Array.from({ length: 17 }, (_, step) => (
        <line key={`v${step}`} x1={step * 24} y1="0" x2={step * 24} y2="220" />
      ))}
      {Array.from({ length: 10 }, (_, step) => (
        <line key={`h${step}`} x1="0" y1={step * 24} x2="400" y2={step * 24} />
      ))}
    </g>
  );
}

function Frame({ fill, children }: { fill: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="220" fill={fill} />
      {children}
    </svg>
  );
}

function CalculusAbArt() {
  return (
    <Frame fill="#2a2c33">
      <PlotGrid stroke="#33363e" />
      <defs>
        <linearGradient id="course-ab-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e0532c" stopOpacity="0.35" />
          <stop offset="1" stopColor="#e0532c" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M150 190 C 190 190, 210 150, 240 110 S 300 40, 380 30 L380 190 Z"
        fill="url(#course-ab-area)"
      />
      <path
        d="M30 190 C 100 190, 120 190, 150 190 C 190 190, 210 150, 240 110 S 300 40, 380 30"
        fill="none"
        stroke="#f3ede4"
        strokeWidth="2.6"
      />
      <line
        x1="150"
        y1="190"
        x2="150"
        y2="10"
        stroke="#ff9a77"
        strokeWidth="1"
        strokeDasharray="3 5"
        opacity="0.6"
      />
      <line
        x1="170"
        y1="205"
        x2="320"
        y2="15"
        stroke="#ff7a50"
        strokeWidth="2.2"
        strokeDasharray="6 6"
      />
      <circle
        cx="240"
        cy="110"
        r="6.5"
        fill="#1f2126"
        stroke="#ff7a50"
        strokeWidth="3"
      />
      <text x="260" y="168" fontSize="20" fill="#f3ede4">
        ∫ f(x) dx
      </text>
      <text x="60" y="170" fontSize="17" fill="#ffb397">
        f′(a)
      </text>
    </Frame>
  );
}

function PrecalculusArt() {
  return (
    <Frame fill="#dbe7f7">
      <PlotGrid stroke="#c5d6ee" />
      <circle
        cx="110"
        cy="112"
        r="62"
        fill="#fff"
        fillOpacity="0.7"
        stroke="#23252b"
        strokeWidth="2.2"
      />
      <line
        x1="40"
        y1="112"
        x2="380"
        y2="112"
        stroke="#7e8ba3"
        strokeWidth="1.2"
      />
      <line
        x1="110"
        y1="40"
        x2="110"
        y2="184"
        stroke="#7e8ba3"
        strokeWidth="1.2"
      />
      <line
        x1="110"
        y1="112"
        x2="153.8"
        y2="68.2"
        stroke="#e0532c"
        strokeWidth="2.6"
      />
      <line
        x1="153.8"
        y1="68.2"
        x2="153.8"
        y2="112"
        stroke="#e0532c"
        strokeWidth="1.6"
        strokeDasharray="4 4"
      />
      <circle cx="153.8" cy="68.2" r="5.5" fill="#e0532c" />
      <line
        x1="153.8"
        y1="68.2"
        x2="209"
        y2="68.2"
        stroke="#e0532c"
        strokeWidth="1.2"
        strokeDasharray="3 5"
        opacity="0.7"
      />
      <path
        d="M172 112 C 190 70, 202 50, 209 50 S 228 70, 246 112 S 282 174, 290 174 S 316 150, 334 112 S 360 50, 370 50"
        fill="none"
        stroke="#23252b"
        strokeWidth="2.6"
      />
      <text x="128" y="104" fontSize="16" fontStyle="italic" fill="#23252b">
        θ
      </text>
      <text x="262" y="200" fontSize="17" fill="#23252b">
        y = sin θ
      </text>
    </Frame>
  );
}

const ROSE_CURVE =
  "M208.0 110.0 L208.0 110.8 L207.8 111.6 L207.6 112.3 L207.4 113.1 L207.0 113.9 L206.6 114.6 L206.1 115.3 L205.5 116.1 L204.9 116.8 L204.1 117.4 L203.3 118.1 L202.5 118.7 L201.5 119.4 L200.5 119.9 L199.4 120.5 L198.3 121.0 L197.1 121.5 L195.8 122.0 L194.5 122.4 L193.1 122.8 L191.6 123.1 L190.1 123.4 L188.6 123.7 L187.0 123.9 L185.3 124.1 L183.6 124.3 L181.8 124.3 L180.0 124.4 L178.2 124.4 L176.3 124.3 L174.4 124.2 L172.5 124.1 L170.5 123.9 L168.5 123.6 L166.5 123.3 L164.4 123.0 L162.3 122.5 L160.2 122.1 L158.1 121.6 L156.0 121.0 L153.9 120.4 L151.8 119.7 L149.6 119.0 L147.5 118.2 L145.4 117.4 L143.3 116.6 L141.1 115.7 L139.0 114.7 L136.9 113.7 L134.8 112.6 L132.8 111.6 L130.7 110.4 L128.7 109.2 L126.7 108.0 L124.7 106.8 L122.8 105.5 L120.9 104.2 L119.0 102.8 L117.2 101.4 L115.4 100.0 L113.6 98.5 L111.9 97.1 L110.2 95.6 L108.6 94.1 L107.0 92.5 L105.5 91.0 L104.0 89.4 L102.6 87.8 L101.2 86.2 L99.9 84.6 L98.6 83.0 L97.4 81.4 L96.3 79.8 L95.2 78.2 L94.1 76.6 L93.2 75.0 L92.3 73.4 L91.4 71.8 L90.6 70.3 L89.9 68.7 L89.3 67.2 L88.7 65.7 L88.1 64.2 L87.7 62.8 L87.3 61.4 L86.9 60.0 L86.6 58.6 L86.4 57.3 L86.3 56.0 L86.2 54.8 L86.1 53.6 L86.1 52.4 L86.2 51.3 L86.4 50.2 L86.5 49.2 L86.8 48.3 L87.1 47.4 L87.4 46.5 L87.8 45.7 L88.3 45.0 L88.8 44.4 L89.3 43.8 L89.9 43.2 L90.5 42.7 L91.2 42.3 L91.9 42.0 L92.6 41.7 L93.4 41.5 L94.2 41.4 L95.1 41.4 L95.9 41.4 L96.8 41.5 L97.7 41.6 L98.7 41.9 L99.6 42.2 L100.6 42.5 L101.6 43.0 L102.6 43.5 L103.6 44.1 L104.7 44.8 L105.7 45.6 L106.7 46.4 L107.8 47.3 L108.8 48.2 L109.8 49.3 L110.8 50.4 L111.9 51.5 L112.9 52.8 L113.9 54.1 L114.9 55.4 L115.8 56.9 L116.8 58.4 L117.7 59.9 L118.6 61.5 L119.5 63.2 L120.4 64.9 L121.2 66.7 L122.0 68.5 L122.8 70.4 L123.5 72.3 L124.2 74.3 L124.9 76.3 L125.5 78.3 L126.1 80.4 L126.7 82.5 L127.2 84.7 L127.7 86.9 L128.1 89.1 L128.5 91.3 L128.8 93.6 L129.1 95.9 L129.4 98.2 L129.6 100.5 L129.8 102.8 L129.9 105.1 L130.0 107.5 L130.0 109.8 L130.0 112.2 L129.9 114.5 L129.8 116.8 L129.6 119.1 L129.4 121.5 L129.2 123.8 L128.9 126.0 L128.5 128.3 L128.2 130.5 L127.7 132.8 L127.3 134.9 L126.8 137.1 L126.2 139.2 L125.6 141.3 L125.0 143.4 L124.3 145.4 L123.6 147.4 L122.9 149.3 L122.1 151.2 L121.3 153.0 L120.5 154.8 L119.6 156.5 L118.8 158.2 L117.8 159.8 L116.9 161.4 L116.0 162.9 L115.0 164.3 L114.0 165.7 L113.0 167.0 L112.0 168.3 L111.0 169.5 L110.0 170.6 L109.0 171.6 L107.9 172.6 L106.9 173.5 L105.8 174.3 L104.8 175.1 L103.8 175.8 L102.8 176.4 L101.8 176.9 L100.8 177.4 L99.8 177.8 L98.8 178.1 L97.9 178.3 L97.0 178.5 L96.1 178.6 L95.2 178.6 L94.4 178.6 L93.5 178.5 L92.8 178.3 L92.0 178.0 L91.3 177.7 L90.6 177.3 L90.0 176.9 L89.4 176.3 L88.9 175.7 L88.4 175.1 L87.9 174.4 L87.5 173.6 L87.1 172.8 L86.8 171.9 L86.6 170.9 L86.4 169.9 L86.2 168.9 L86.2 167.8 L86.1 166.6 L86.2 165.4 L86.2 164.2 L86.4 162.9 L86.6 161.6 L86.9 160.3 L87.2 158.9 L87.6 157.4 L88.1 156.0 L88.6 154.5 L89.2 153.0 L89.8 151.5 L90.5 150.0 L91.3 148.4 L92.1 146.8 L93.0 145.2 L94.0 143.7 L95.0 142.1 L96.1 140.4 L97.2 138.8 L98.4 137.2 L99.7 135.6 L101.0 134.0 L102.4 132.4 L103.8 130.8 L105.2 129.3 L106.8 127.7 L108.3 126.2 L110.0 124.7 L111.6 123.2 L113.3 121.7 L115.1 120.2 L116.9 118.8 L118.7 117.4 L120.6 116.1 L122.5 114.7 L124.4 113.4 L126.4 112.2 L128.4 110.9 L130.4 109.8 L132.4 108.6 L134.5 107.5 L136.6 106.5 L138.7 105.5 L140.8 104.5 L142.9 103.6 L145.0 102.7 L147.2 101.9 L149.3 101.1 L151.4 100.4 L153.6 99.7 L155.7 99.1 L157.8 98.5 L159.9 98.0 L162.0 97.5 L164.1 97.1 L166.1 96.7 L168.2 96.4 L170.2 96.2 L172.2 96.0 L174.1 95.8 L176.0 95.7 L177.9 95.6 L179.7 95.6 L181.5 95.6 L183.3 95.7 L185.0 95.9 L186.7 96.0 L188.3 96.2 L189.9 96.5 L191.4 96.8 L192.9 97.2 L194.3 97.5 L195.6 98.0 L196.9 98.4 L198.1 98.9 L199.3 99.4 L200.4 100.0 L201.4 100.6 L202.3 101.2 L203.2 101.8 L204.0 102.5 L204.8 103.1 L205.4 103.8 L206.0 104.5 L206.5 105.3 L207.0 106.0 L207.3 106.8 L207.6 107.5 L207.8 108.3 L207.9 109.1 L208.0 109.9 Z";

function CalculusBcArt() {
  const radii = [20, 42, 64, 86, 108, 130, 152, 174, 196];
  const rays = [
    [330, 110],
    [303.2, 210],
    [230, 283.2],
    [130, 310],
    [30, 283.2],
    [-43.2, 210],
    [-70, 110],
    [-43.2, 10],
    [30, -63.2],
    [130, -90],
    [230, -63.2],
    [303.2, 10],
  ];

  return (
    <Frame fill="#f6dbe8">
      <g fill="none" stroke="#ecc6d8" strokeWidth="1">
        {radii.map((radius) => (
          <circle key={radius} cx="130" cy="110" r={radius} />
        ))}
        {rays.map(([x2, y2]) => (
          <line key={`${x2}-${y2}`} x1="130" y1="110" x2={x2} y2={y2} />
        ))}
      </g>
      <path
        d={ROSE_CURVE}
        fill="#e0532c"
        fillOpacity="0.12"
        stroke="#e0532c"
        strokeWidth="2.4"
      />
      <text x="246" y="70" fontSize="18" fill="#23252b">
        r = cos 3θ
      </text>
      <text x="246" y="118" fontSize="18" fill="#23252b">
        Σ xⁿ / n!
      </text>
      <text x="246" y="162" fontSize="16" fill="#8a5c72">
        x(t), y(t)
      </text>
    </Frame>
  );
}

function AlgebraArt() {
  return (
    <Frame fill="#fbe3d1">
      <PlotGrid stroke="#f2cfb6" />
      <line
        x1="20"
        y1="180"
        x2="390"
        y2="180"
        stroke="#b39780"
        strokeWidth="1.2"
      />
      <line
        x1="200"
        y1="10"
        x2="200"
        y2="210"
        stroke="#b39780"
        strokeWidth="1.2"
      />
      <path
        d="M90 20 Q 200 290, 310 20"
        fill="none"
        stroke="#23252b"
        strokeWidth="2.6"
      />
      <line
        x1="40"
        y1="200"
        x2="380"
        y2="30"
        stroke="#e0532c"
        strokeWidth="2.4"
      />
      <circle
        cx="162.1"
        cy="138.9"
        r="6"
        fill="#fff"
        stroke="#e0532c"
        strokeWidth="3"
      />
      <circle
        cx="282.7"
        cy="78.6"
        r="6"
        fill="#fff"
        stroke="#e0532c"
        strokeWidth="3"
      />
      <text x="232" y="206" fontSize="17" fill="#23252b">
        y = x² − 4
      </text>
      <text x="22" y="120" fontSize="17" fill="#c8431f">
        y = ½x + 1
      </text>
    </Frame>
  );
}

function SatArt() {
  return (
    <Frame fill="#e7f3ea">
      <PlotGrid stroke="#c5dcc9" />
      <line
        x1="28"
        y1="186"
        x2="372"
        y2="186"
        stroke="#7d9a86"
        strokeWidth="1.2"
      />
      <line
        x1="48"
        y1="18"
        x2="48"
        y2="202"
        stroke="#7d9a86"
        strokeWidth="1.2"
      />
      <path
        d="M48 168 L 120 132 L 196 108 L 280 62 L 360 36"
        fill="none"
        stroke="#23252b"
        strokeWidth="2.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle
        cx="120"
        cy="132"
        r="5.5"
        fill="#fff"
        stroke="#e0532c"
        strokeWidth="3"
      />
      <circle
        cx="280"
        cy="62"
        r="5.5"
        fill="#fff"
        stroke="#e0532c"
        strokeWidth="3"
      />
      <text x="168" y="168" fontSize="17" fill="#23252b">
        y = mx + b
      </text>
    </Frame>
  );
}

function GenericArt({ index }: { index: number }) {
  const fill = ["#dbe7f7", "#f6dbe8", "#fbe3d1", "#f3ede4"][index % 4];
  const line = ["#c5d6ee", "#ecc6d8", "#f2cfb6", "#e7dfd3"][index % 4];

  return (
    <Frame fill={fill ?? "#f3ede4"}>
      <PlotGrid stroke={line ?? "#e7dfd3"} />
      <path
        d="M30 180 C 120 176, 160 120, 220 90 S 320 36, 380 28"
        fill="none"
        stroke="#23252b"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle
        cx="220"
        cy="90"
        r="6"
        fill="#fff"
        stroke="#e0532c"
        strokeWidth="3"
      />
    </Frame>
  );
}

export function CourseArt({
  course,
  index = 0,
}: {
  course: CourseArtSource;
  index?: number;
}) {
  switch (courseArtKind(course)) {
    case "ab":
      return <CalculusAbArt />;
    case "precalc":
      return <PrecalculusArt />;
    case "bc":
      return <CalculusBcArt />;
    case "algebra":
      return <AlgebraArt />;
    case "sat":
      return <SatArt />;
    default:
      return <GenericArt index={index} />;
  }
}
