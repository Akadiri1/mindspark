"use client";

/**
 * MindSpark Logo — stylised "M" flowing into "S" with a spark accent.
 *
 * Props
 * ─────
 * size      – width & height in px  (default 40)
 * rounded   – border-radius style   ("xl" | "2xl" | "full")
 * glow      – add a coloured box-shadow
 * iconOnly  – render just the SVG mark without the container
 */
export default function MindSparkLogo({
  size = 40,
  rounded = "xl",
  glow = false,
  iconOnly = false,
}: {
  size?: number;
  rounded?: "xl" | "2xl" | "full";
  glow?: boolean;
  iconOnly?: boolean;
}) {
  const pad = size * 0.15;          // inner padding so paths don't clip
  const inner = size - pad * 2;     // usable drawing area

  const mark = (
    <svg
      width={iconOnly ? size : inner}
      height={iconOnly ? size : inner}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="MindSpark logo"
    >
      <defs>
        <linearGradient id="ms-grad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#e0d4ff" />
        </linearGradient>
      </defs>

      {/* ── Stylised M ── */}
      <path
        d="M12 50 L12 20 L24 36 L32 24 L40 36 L52 20 L52 50"
        stroke="url(#ms-grad)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        opacity="0.95"
      />

      {/* ── S curve woven through the M ── */}
      <path
        d="M22 26 C28 22, 38 22, 38 28 C38 34, 26 34, 26 40 C26 46, 36 46, 42 42"
        stroke="url(#ms-grad)"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.6"
      />

      {/* ── Spark accent (4-point star) ── */}
      <g transform="translate(50, 12)">
        <path
          d="M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5 Z"
          fill="#fbbf24"
          opacity="0.95"
        />
      </g>
      {/* small secondary spark */}
      <g transform="translate(44, 8) scale(0.45)">
        <path
          d="M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5 Z"
          fill="#fbbf24"
          opacity="0.7"
        />
      </g>
    </svg>
  );

  if (iconOnly) return mark;

  const radiusMap = { xl: "0.75rem", "2xl": "1rem", full: "9999px" };

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: radiusMap[rounded],
        background: "linear-gradient(135deg, #7c3aed, #ec4899)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        boxShadow: glow
          ? "0 6px 20px rgba(124,58,237,0.35)"
          : undefined,
      }}
    >
      {mark}
    </div>
  );
}
