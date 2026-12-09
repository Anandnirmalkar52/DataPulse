import { BRAND } from "@/lib/constants/brand";
import { cn } from "@/lib/utils/cn";

interface DataPulseLogoProps {
  showTagline?: boolean;
  compact?: boolean;
  className?: string;
}

export function DataPulseLogo({
  showTagline = false,
  compact = false,
  className,
}: DataPulseLogoProps) {
  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-navy-850 shadow-[0_0_20px_rgba(6,182,212,0.18)]">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="h-5 w-5"
        >
          <path
            d="M4 17.5H9L12.5 9L16.5 24L20.5 7.5L23.5 17.5H28"
            stroke="url(#datapulse-logo-stroke)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="28" cy="17.5" r="1.8" fill="#22D3EE" />
          <defs>
            <linearGradient
              id="datapulse-logo-stroke"
              x1="4"
              y1="16"
              x2="28"
              y2="16"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#06B6D4" />
              <stop offset="0.55" stopColor="#22D3EE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="text-base font-semibold tracking-tight text-slate-50">
            {BRAND.name}
          </span>
          {!compact && (
            <span className="rounded-full border border-cyan-400/25 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider text-cyan-300 uppercase">
              MVP
            </span>
          )}
        </div>
        {showTagline && (
          <span className="text-[11px] font-medium tracking-wide text-slate-400">
            {BRAND.tagline}
          </span>
        )}
      </div>
    </div>
  );
}
