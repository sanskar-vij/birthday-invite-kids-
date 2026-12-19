import type { CSSProperties, ReactNode } from "react";
import { cn } from "../utils/cn";
import woodUrl from "../assets/wood.jpg";

// Make the generated wood texture available to every .wood-surface element.
document.documentElement.style.setProperty("--wood-url", `url(${woodUrl})`);

export function WoodSign({
  children,
  className,
  rotate = -1.5,
  nails = true,
  sway = true,
}: {
  children: ReactNode;
  className?: string;
  rotate?: number;
  nails?: boolean;
  sway?: boolean;
}) {
  return (
    <div style={{ transform: `rotate(${rotate}deg)` }} className="w-full">
      <div className={cn("wood-surface relative rounded-2xl", sway && "sign-sway", className)}>
        {nails && (
          <>
            <span className="nail left-2 top-2" aria-hidden />
            <span className="nail right-2 top-2" aria-hidden />
            <span className="nail bottom-2 left-2" aria-hidden />
            <span className="nail bottom-2 right-2" aria-hidden />
          </>
        )}
        {children}
      </div>
    </div>
  );
}

export function WoodButton({
  children,
  className,
  onClick,
  style,
  ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  style?: CSSProperties;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      style={style}
      className={cn(
        "wood-surface press pointer-events-auto inline-flex items-center justify-center gap-2 rounded-full font-display text-bark",
        className
      )}
    >
      {children}
    </button>
  );
}

export function Ribbon({
  children,
  onClick,
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button type="button" onClick={onClick} className={cn("press pointer-events-auto relative font-display", className)}>
      <span
        aria-hidden
        className="absolute top-[16%] -left-[13%] h-[78%] w-[22%] bg-[#d99400] shadow-md"
        style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%, 32% 50%)" }}
      />
      <span
        aria-hidden
        className="absolute top-[16%] -right-[13%] h-[78%] w-[22%] bg-[#d99400] shadow-md"
        style={{ clipPath: "polygon(0 0, 100% 0, 68% 50%, 100% 100%, 0 100%)" }}
      />
      <span className="cta-shine toon-sm relative z-10 block rounded-[0.35em] border-[3px] border-[#c77f00] bg-gradient-to-b from-[#ffdf6b] via-[#ffc933] to-[#f0a800] px-[1.1em] py-[0.28em] text-cherry shadow-[0_6px_0_#b57e00,0_12px_18px_rgba(90,50,0,0.35)]">
        {children}
      </span>
    </button>
  );
}

export function IconChip({
  children,
  className,
  tone = "red",
}: {
  children: ReactNode;
  className?: string;
  tone?: "red" | "blue" | "green" | "amber";
}) {
  const tones: Record<string, string> = {
    red: "from-[#ff6a5c] to-[#d92c22] border-[#a81f17]",
    blue: "from-[#5f8df0] to-[#2456c4] border-[#17398a]",
    green: "from-[#5fd47c] to-[#2fa84f] border-[#1f7c39]",
    amber: "from-[#ffd45e] to-[#f5a800] border-[#c07f00]",
  };
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[26%] border-2 bg-gradient-to-b text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.45),0_3px_5px_rgba(60,30,5,0.35)]",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
