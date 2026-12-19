import type { CSSProperties } from "react";
import { ArrowRight, CalendarDays, CalendarPlus, Clock, MapPin } from "lucide-react";
import details from "../assets/scene-details.jpg";
import { WoodSign, WoodButton, IconChip } from "../components/Wood";
import { Countdown } from "../components/Countdown";
import { PARTY, downloadIcs } from "../lib/party";
import { partyAudio } from "../lib/audio";

const d = (v: number) => ({ "--d": `${v}s` } as CSSProperties);

export function DetailsScreen({ onRsvp, toast }: { onRsvp: () => void; toast: (m: string) => void }) {
  return (
    <>
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(180deg, #0068c9 0%, #017bd9 18%, #1faaf5 52%, #8fd5f8 100%)" }}
        aria-hidden
      />
      <div
        className="par"
        style={{
          "--d": 0.25,
          transform: "translate3d(calc(var(--px, 0) * var(--d, 0.25) * 1px), calc(var(--py, 0) * var(--d, 0.25) * 1px), 0)",
        } as CSSProperties}
      >
        <img
          src={details}
          alt="Aarav and his puppy peek up from the grass under bunting and balloons"
          className="absolute -bottom-[1%] left-1/2 h-auto w-[106%] max-w-none -translate-x-1/2 select-none"
          style={{
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, transparent 10%, black 22%, black 100%)",
            maskImage: "linear-gradient(to bottom, transparent 0%, transparent 10%, black 22%, black 100%)",
          }}
          draggable={false}
        />
      </div>

      {/* crisp festive bunting garland at the top */}
      <svg
        viewBox="0 0 400 58"
        preserveAspectRatio="xMidYMin slice"
        className="pointer-events-none absolute inset-x-0 top-0 z-[1] w-full drop-shadow-[0_3px_4px_rgba(0,40,100,0.28)]"
        aria-hidden
      >
        <path d="M-8 10 Q 200 42 408 10" fill="none" stroke="#fff3c4" strokeWidth="2.5" />
        {[
          { x: 18, y: 14, c: "#e8332a", rot: 6 },
          { x: 66, y: 20, c: "#ffc933", rot: 4 },
          { x: 118, y: 24, c: "#2e8cf6", rot: 2 },
          { x: 172, y: 26, c: "#4caf50", rot: 0 },
          { x: 228, y: 26, c: "#8e44ad", rot: -1 },
          { x: 282, y: 24, c: "#ff7a22", rot: -3 },
          { x: 334, y: 20, c: "#ffc933", rot: -5 },
          { x: 382, y: 14, c: "#e8332a", rot: -7 },
        ].map((f, i) => (
          <g key={i} transform={`translate(${f.x},${f.y}) rotate(${f.rot})`}>
            <polygon points="-24,0 24,0 0,38" fill={f.c} stroke="#fff9ec" strokeWidth="1.5" strokeLinejoin="round" />
            <polygon points="-16,3 16,3 0,29" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" strokeDasharray="3 2.5" />
          </g>
        ))}
      </svg>

      <div className="par" style={{ "--d": 1.25 } as CSSProperties}>
        <div className="absolute inset-x-[5.5cqw] top-[6.4cqh] flex flex-col items-center gap-[1.8cqh]">
          <div className="rise w-full" style={d(0.12)}>
            <WoodSign rotate={1.4} className="px-[5cqw] pb-[3.4cqw] pt-[3cqw] text-center">
              <p className="font-script wood-text text-[5cqw] leading-tight">Join us to celebrate</p>
              <h2 className="toon font-display text-[11cqw] leading-[0.98] text-cherry">Aarav's</h2>
              <p className="toon font-display text-[8.5cqw] leading-[1.05] text-royal">5th Birthday!</p>

              <div className="my-[2.2cqw] border-t-2 border-dashed border-wooddeep/50" />

              <div className="flex flex-col gap-[2.1cqw] text-left">
                <div className="flex items-center gap-[3cqw]">
                  <IconChip tone="red" className="size-[9cqw]">
                    <CalendarDays className="w-[5cqw]" strokeWidth={2.6} />
                  </IconChip>
                  <div className="leading-tight">
                    <p className="text-[4.8cqw] font-extrabold text-bark">{PARTY.dayLabel}</p>
                    <p className="text-[4.2cqw] font-bold text-bark/80">{PARTY.dateLabel}</p>
                  </div>
                </div>
                <div className="flex items-center gap-[3cqw]">
                  <IconChip tone="red" className="size-[9cqw]">
                    <Clock className="w-[5cqw]" strokeWidth={2.6} />
                  </IconChip>
                  <p className="text-[4.8cqw] font-extrabold text-bark">{PARTY.timeLabel}</p>
                </div>
                <div className="flex items-center gap-[3cqw]">
                  <IconChip tone="red" className="size-[9cqw]">
                    <MapPin className="w-[5cqw]" strokeWidth={2.6} />
                  </IconChip>
                  <div className="leading-tight">
                    <p className="text-[4.8cqw] font-extrabold text-bark">{PARTY.venue},</p>
                    <p className="text-[4.2cqw] font-bold text-bark/80">{PARTY.city}</p>
                  </div>
                </div>
              </div>

              <p className="mt-[2.2cqw] font-script text-[4.3cqw] leading-snug text-bark/90">
                Your presence will make my birthday super fun!
              </p>
            </WoodSign>
          </div>

          <div className="rise flex flex-col items-center gap-[0.8cqh]" style={d(0.35)}>
            <p className="rounded-full bg-royaldeep/35 px-[3.5cqw] py-[0.5cqw] font-display text-[3.9cqw] tracking-wider text-white backdrop-blur-[2px] [text-shadow:0_1px_2px_rgba(15,40,90,0.4)]">
              PARTY STARTS IN
            </p>
            <Countdown size="sm" />
          </div>

          <div className="flex items-center justify-center gap-[2.8cqw] pt-[0.4cqh]">
            <div className="pop" style={d(0.5)}>
              <WoodButton
                onClick={() => {
                  downloadIcs();
                  partyAudio.pop();
                  toast("Saved! See you on 20th Dec 📅");
                }}
                className="px-[4.5cqw] py-[2cqw] text-[4cqw]"
              >
                <CalendarPlus className="w-[4.4cqw]" strokeWidth={2.8} />
                Add to Calendar
              </WoodButton>
            </div>
            <div className="pop" style={d(0.62)}>
              <button
                type="button"
                onClick={onRsvp}
                className="btn-glossy-red cta-shine press pe inline-flex items-center gap-[1.6cqw] rounded-full px-[5.5cqw] py-[2cqw] font-display text-[4cqw] text-white"
              >
                RSVP
                <ArrowRight className="w-[4.2cqw]" strokeWidth={3} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
