import { useId, useRef, useState } from "react";
import type { CSSProperties, MouseEvent } from "react";
import { cn } from "../utils/cn";
import { popBurst } from "../lib/fx";
import { partyAudio } from "../lib/audio";

export function Balloon({
  color = "#e8332a",
  className,
  style,
}: {
  color?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const id = useId();
  return (
    <svg viewBox="0 0 60 104" className={className} style={style} aria-hidden>
      <defs>
        <radialGradient id={id} cx="35%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="28%" stopColor={color} stopOpacity="1" />
          <stop offset="100%" stopColor={color} />
        </radialGradient>
      </defs>
      <path
        d="M30 61 C 22 73, 40 81, 30 97"
        fill="none"
        stroke="#8a5a23"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.65"
        className="balloon-string"
      />
      <ellipse cx="30" cy="30" rx="23" ry="27" fill={`url(#${id})`} />
      <ellipse cx="30" cy="44" rx="17" ry="10" fill="#000" opacity="0.1" />
      <path d="M30 55 l-6.5 8 h13 z" fill={color} stroke="rgba(0,0,0,0.15)" strokeWidth="1" />
      <ellipse cx="21" cy="19" rx="6.5" ry="9.5" fill="#fff" opacity="0.55" transform="rotate(-18 21 19)" />
    </svg>
  );
}

export function PopBalloon({
  color = "#e8332a",
  className,
  style,
}: {
  color?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const [phase, setPhase] = useState<"idle" | "pop" | "gone" | "respawn">("idle");
  const timerRef = useRef<number | null>(null);

  const onPop = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (phase === "pop" || phase === "gone") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (r.left + r.width / 2) / window.innerWidth;
    const y = (r.top + r.height * 0.35) / window.innerHeight;
    partyAudio.unlock();
    partyAudio.pop();
    popBurst(x, y, color);
    setPhase("pop");
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setPhase("gone");
      timerRef.current = window.setTimeout(() => {
        setPhase("respawn");
        timerRef.current = window.setTimeout(() => setPhase("idle"), 600);
      }, 1700);
    }, 240);
  };

  if (phase === "gone") return null;

  return (
    <button
      type="button"
      onClick={onPop}
      aria-label="Pop balloon"
      className={cn(
        "balloon-btn",
        phase === "pop" && "balloon-pop",
        phase === "respawn" && "balloon-respawn",
        className
      )}
      style={style}
    >
      <Balloon color={color} className="block h-auto w-full" />
    </button>
  );
}

export function BalloonCluster({
  className,
  style,
  colors = ["#e8332a", "#ffc933", "#2456c4"],
}: {
  className?: string;
  style?: CSSProperties;
  colors?: [string, string, string] | string[];
}) {
  return (
    <div className={cn("sway pointer-events-none", className)} style={style} aria-hidden>
      <div className="relative h-full w-full">
        <Balloon color={colors[1]} className="balloon-cluster-a absolute left-0 top-[12%] w-[52%] -rotate-12" />
        <Balloon color={colors[2]} className="balloon-cluster-b absolute right-0 top-[10%] w-[52%] rotate-12" />
        <Balloon color={colors[0]} className="balloon-cluster-c absolute left-1/2 top-0 w-[58%] -translate-x-1/2" />
      </div>
    </div>
  );
}
