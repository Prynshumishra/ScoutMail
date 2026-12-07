"use client";

/**
 * Custom geometric SVG logo for ScoutMail (architectural twin-bar + signal mark).
 */
export function ScoutMailLogo({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="smGrad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="url(#smGrad)" />
      <rect x="7.5" y="8.5" width="4.5" height="15" rx="1.5" fill="#FFFFFF" />
      <path
        d="M14.5 10C14.5 9.17157 15.1716 8.5 16 8.5H23C23.8284 8.5 24.5 9.17157 24.5 10V13.5C24.5 14.3284 23.8284 15 23 15H14.5V10Z"
        fill="#E0F2FE"
      />
      <rect x="14.5" y="17.5" width="7" height="6" rx="1.5" fill="#FFFFFF" />
    </svg>
  );
}

const COMPANY_STYLES: Record<
  string,
  { bg: string; fg: string; abbr: string; accent: string }
> = {
  "sarvam ai": { bg: "#EEF2FF", fg: "#3730A3", abbr: "SA", accent: "#4F46E5" },
  composio: { bg: "#EFF6FF", fg: "#1D4ED8", abbr: "CO", accent: "#2563EB" },
  emergent: { bg: "#F5F3FF", fg: "#5B21B6", abbr: "EM", accent: "#7C3AED" },
  bolna: { bg: "#ECFEFF", fg: "#0E7490", abbr: "BN", accent: "#0891B2" },
  clueso: { bg: "#EFF6FF", fg: "#1E40AF", abbr: "CL", accent: "#3B82F6" },
  atomicwork: { bg: "#F0FDF4", fg: "#166534", abbr: "AW", accent: "#16A34A" },
  simplismart: { bg: "#EEF2FF", fg: "#4338CA", abbr: "SS", accent: "#6366F1" },
  portkey: { bg: "#FAF5FF", fg: "#6B21A8", abbr: "PK", accent: "#9333EA" },
  signoz: { bg: "#FFF7ED", fg: "#C2410C", abbr: "SN", accent: "#EA580C" },
  appsmith: { bg: "#FFF1F2", fg: "#BE123C", abbr: "AS", accent: "#E11D48" },
  tooljet: { bg: "#EFF6FF", fg: "#1D4ED8", abbr: "TJ", accent: "#2563EB" },
  "smallest.ai": { bg: "#F0FDFA", fg: "#115E59", abbr: "SM", accent: "#0D9488" },
  "murf ai": { bg: "#F5F3FF", fg: "#6D28D9", abbr: "MF", accent: "#7C3AED" },
  floworks: { bg: "#EFF6FF", fg: "#1E3A8A", abbr: "FW", accent: "#1D4ED8" },
  "adalat ai": { bg: "#FEFCE8", fg: "#854D0E", abbr: "AD", accent: "#CA8A04" },
  "soket ai": { bg: "#F1F5F9", fg: "#0F172A", abbr: "SK", accent: "#334155" },
  neysa: { bg: "#ECFEFF", fg: "#155E75", abbr: "NY", accent: "#0284C7" },
  "agrani labs": { bg: "#F8FAFC", fg: "#1E293B", abbr: "AG", accent: "#475569" },
  "ripik.ai": { bg: "#EFF6FF", fg: "#1D4ED8", abbr: "RP", accent: "#2563EB" },
  atlan: { bg: "#EFF6FF", fg: "#1E40AF", abbr: "AT", accent: "#2563EB" },
  postman: { bg: "#FFF7ED", fg: "#C2410C", abbr: "PM", accent: "#F97316" },
  hasura: { bg: "#ECFEFF", fg: "#0E7490", abbr: "HS", accent: "#06B6D4" },
  browserstack: { bg: "#FFF7ED", fg: "#9A3412", abbr: "BS", accent: "#EA580C" },
  sprinto: { bg: "#FEF2F2", fg: "#B91C1C", abbr: "SP", accent: "#DC2626" },
  zluri: { bg: "#EEF2FF", fg: "#3730A3", abbr: "ZL", accent: "#4F46E5" },
  devrev: { bg: "#F8FAFC", fg: "#0F172A", abbr: "DR", accent: "#1E293B" },
  razorpay: { bg: "#EFF6FF", fg: "#1E3A8A", abbr: "RZ", accent: "#2563EB" },
  setu: { bg: "#ECFDF5", fg: "#065F46", abbr: "ST", accent: "#10B981" },
  hyperface: { bg: "#F5F3FF", fg: "#5B21B6", abbr: "HF", accent: "#7C3AED" },
  "cashfree payments": { bg: "#F0FDF4", fg: "#166534", abbr: "CF", accent: "#16A34A" },
  groww: { bg: "#ECFDF5", fg: "#047857", abbr: "GR", accent: "#10B981" },
  zerodha: { bg: "#EFF6FF", fg: "#1D4ED8", abbr: "ZD", accent: "#3B82F6" },
  cred: { bg: "#0F172A", fg: "#F8FAFC", abbr: "CR", accent: "#334155" },
  khatabook: { bg: "#FEF2F2", fg: "#B91C1C", abbr: "KB", accent: "#EF4444" },
  slice: { bg: "#FAF5FF", fg: "#6B21A8", abbr: "SL", accent: "#9333EA" },
  jupiter: { bg: "#FFF1F2", fg: "#BE123C", abbr: "JP", accent: "#F43F5E" },
  ambak: { bg: "#EFF6FF", fg: "#1E40AF", abbr: "AM", accent: "#2563EB" },
  jar: { bg: "#F5F3FF", fg: "#5B21B6", abbr: "JR", accent: "#7C3AED" },
  plum: { bg: "#FAF5FF", fg: "#6B21A8", abbr: "PL", accent: "#A855F7" },
  zepto: { bg: "#F5F3FF", fg: "#5B21B6", abbr: "ZP", accent: "#7C3AED" },
  ultrahuman: { bg: "#0F172A", fg: "#E2E8F0", abbr: "UH", accent: "#475569" },
  meesho: { bg: "#FDF2F8", fg: "#9D174D", abbr: "MS", accent: "#DB2777" },
  supertails: { bg: "#FFF7ED", fg: "#C2410C", abbr: "SU", accent: "#F97316" },
  mokobara: { bg: "#FEFCE8", fg: "#854D0E", abbr: "MK", accent: "#CA8A04" },
  "namma yatri": { bg: "#FEFCE8", fg: "#A16207", abbr: "NY", accent: "#EAB308" }
};

function deriveCompanyStyle(name: string) {
  const key = name.trim().toLowerCase();
  if (COMPANY_STYLES[key]) return COMPANY_STYLES[key];
  const words = name.trim().split(/\s+/).filter(Boolean);
  const abbr =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : name.slice(0, 2).toUpperCase();
  return { bg: "#F1F5F9", fg: "#1E293B", abbr: abbr || "CO", accent: "#475569" };
}

/**
 * Clean square SVG company monogram for tables and experience timelines.
 */
export function CompanyLogoSvg({
  name,
  size = "md"
}: {
  name: string;
  size?: "sm" | "md" | "lg";
}) {
  const style = deriveCompanyStyle(name);
  const dims =
    size === "sm"
      ? "h-6 w-6 rounded-md text-[10px]"
      : size === "lg"
      ? "h-10 w-10 rounded-xl text-xs"
      : "h-8 w-8 rounded-lg text-[11px]";

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center border font-semibold tracking-tight ${dims}`}
      style={{
        backgroundColor: style.bg,
        color: style.fg,
        borderColor: `${style.accent}30`
      }}
      title={name}
    >
      <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
        <rect x="0" y="0" width="32" height="32" rx="7" fill={style.bg} />
        <rect
          x="3"
          y="3"
          width="4"
          height="4"
          rx="1"
          fill={style.accent}
          opacity="0.7"
        />
        <text
          x="16"
          y="19.5"
          textAnchor="middle"
          fill={style.fg}
          fontSize="11.5"
          fontWeight="700"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          {style.abbr}
        </text>
      </svg>
    </span>
  );
}

/**
 * Crisp inline SVG upload illustration for the resume dropzone.
 */
export function ResumeUploadSvg({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill="#EFF6FF" />
      <rect
        x="0.5"
        y="0.5"
        width="39"
        height="39"
        rx="9.5"
        stroke="#BFDBFE"
      />
      <path
        d="M20 25V14M20 14L15.5 18.5M20 14L24.5 18.5"
        stroke="#1D4ED8"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 26.5H27"
        stroke="#60A5FA"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}
