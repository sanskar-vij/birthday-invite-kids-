import { ExternalLink } from "lucide-react";
import { PARTY } from "../lib/party";
import { cn } from "../utils/cn";

export function MapCard({ className, onOpen }: { className?: string; onOpen?: () => void }) {
  return (
    <button
      type="button"
      onClick={() => {
        window.open(PARTY.mapsUrl, "_blank", "noopener");
        onOpen?.();
      }}
      aria-label={`Open ${PARTY.venue}, ${PARTY.city} in Google Maps`}
      className={cn(
        "press pointer-events-auto relative block w-full overflow-hidden rounded-xl border-[3px] border-wooddeep bg-[#cdeaa6] shadow-[0_5px_0_#6e441a,0_10px_16px_rgba(60,30,5,0.3)]",
        className
      )}
    >
      <svg viewBox="0 0 220 110" className="block w-full" aria-hidden>
        <rect width="220" height="110" fill="#cdeaa6" />
        <circle cx="30" cy="22" r="14" fill="#a8db85" />
        <circle cx="196" cy="20" r="17" fill="#a8db85" />
        <circle cx="184" cy="96" r="13" fill="#a8db85" />
        <path d="M-8 88 C 55 70, 120 106, 228 80 L 228 118 L -8 118 Z" fill="#6ecbf5" />
        <path d="M-8 88 C 55 70, 120 106, 228 80" fill="none" stroke="#4db4e8" strokeWidth="3" />
        <path d="M-6 42 C 60 36, 150 50, 226 40" fill="none" stroke="#fff3d6" strokeWidth="11" strokeLinecap="round" />
        <path d="M-6 42 C 60 36, 150 50, 226 40" fill="none" stroke="#e8c97e" strokeWidth="1.6" strokeDasharray="7 6" />
        <path d="M64 -6 C 70 30, 62 70, 74 116" fill="none" stroke="#fff3d6" strokeWidth="9" />
        <path d="M64 -6 C 70 30, 62 70, 74 116" fill="none" stroke="#e8c97e" strokeWidth="1.4" strokeDasharray="6 6" />
        <path d="M158 -6 C 152 34, 166 66, 156 116" fill="none" stroke="#fff3d6" strokeWidth="9" />
        <rect x="88" y="12" width="16" height="12" rx="2" fill="#f6d7a0" stroke="#caa15f" />
        <rect x="128" y="16" width="13" height="10" rx="2" fill="#f0b9a0" stroke="#c98a6a" />
        <rect x="24" y="56" width="14" height="11" rx="2" fill="#f6d7a0" stroke="#caa15f" />
        <rect x="188" y="52" width="15" height="11" rx="2" fill="#f0b9a0" stroke="#c98a6a" />
        <circle cx="20" cy="14" r="4" fill="#5cae52" />
        <circle cx="42" cy="30" r="3.4" fill="#5cae52" />
        <circle cx="202" cy="32" r="4" fill="#5cae52" />
        <circle cx="176" cy="12" r="3.2" fill="#5cae52" />
        <circle cx="110" cy="46" r="11" fill="#e8332a" opacity="0.4" className="pulse-ring" />
        <ellipse cx="110" cy="61" rx="8" ry="2.8" fill="#000" opacity="0.22" />
        <path
          d="M110 24 c-9.5 0 -15 7.2 -15 13.6 c0 9.6 15 23.4 15 23.4 s15 -13.8 15 -23.4 c0 -6.4 -5.5 -13.6 -15 -13.6 z"
          fill="#e8332a"
          stroke="#b02525"
          strokeWidth="2"
        />
        <circle cx="110" cy="38" r="5.2" fill="#fffdf4" />
      </svg>
      <span className="pointer-events-none absolute top-[61%] left-1/2 -translate-x-1/2 rounded-full border-[1.5px] border-[#caa15f] bg-paper px-2 py-[1px] font-round text-[10px] font-extrabold whitespace-nowrap text-bark shadow-sm">
        {PARTY.venue}
      </span>
      <span className="absolute right-1.5 top-1.5 rounded-md border border-wooddeep/40 bg-paper/95 p-1 shadow">
        <ExternalLink size={11} className="text-wooddeep" />
      </span>
    </button>
  );
}
