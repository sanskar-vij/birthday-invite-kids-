import { useEffect, useState } from "react";
import { EVENT_START } from "../lib/party";
import { cn } from "../utils/cn";

function useCountdown() {
  const [left, setLeft] = useState(() => Math.max(0, EVENT_START - Date.now()));
  useEffect(() => {
    const t = window.setInterval(() => setLeft(Math.max(0, EVENT_START - Date.now())), 1000);
    return () => window.clearInterval(t);
  }, []);
  const s = Math.floor(left / 1000);
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
    done: left <= 0,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

export function Countdown({ size = "sm", className }: { size?: "sm" | "lg"; className?: string }) {
  const { d, h, m, s, done } = useCountdown();
  if (done) {
    return (
      <div className={cn("font-display text-cherry toon-sm", size === "sm" ? "text-[6cqw]" : "text-2xl", className)}>
        It's party time! 🎉
      </div>
    );
  }
  const cells: Array<[string, string]> = [
    [String(d), "days"],
    [pad(h), "hrs"],
    [pad(m), "min"],
    [pad(s), "sec"],
  ];
  return (
    <div className={cn("flex items-stretch justify-center", size === "sm" ? "gap-[2cqw]" : "gap-2", className)}>
      {cells.map(([v, label]) => (
        <div
          key={label}
          className={cn(
            "flex flex-col items-center justify-center border-2 border-white/70 bg-gradient-to-b from-[#5f8df0] to-[#1d47a8] text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.4),0_4px_8px_rgba(20,40,110,0.35)]",
            size === "sm" ? "w-[13.5cqw] rounded-[14%] py-[1.4cqw]" : "w-16 rounded-xl py-2"
          )}
        >
          <span
            key={v}
            className={cn("tick-pop font-display leading-none tabular-nums", size === "sm" ? "text-[6cqw]" : "text-3xl")}
          >
            {v}
          </span>
          <span
            className={cn(
              "font-round font-bold uppercase tracking-wide text-white/85",
              size === "sm" ? "text-[2.5cqw]" : "text-[10px]"
            )}
          >
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
