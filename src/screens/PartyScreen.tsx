import type { CSSProperties, MouseEvent } from "react";
import partyBg from "../assets/party-bg.jpg";
import aaravJump from "../assets/aarav-jump.png";
import { Ribbon } from "../components/Wood";
import { PopBalloon } from "../components/Balloons";
import { popBurst } from "../lib/fx";
import { partyAudio } from "../lib/audio";

const d = (v: number) => ({ "--d": `${v}s` } as CSSProperties);

const CONFETTI_BITS = [
  { left: "8%", color: "#ffc933", dur: "6.4s", delay: "-1.2s", size: "w-[2.2cqw] h-[1.4cqw]" },
  { left: "22%", color: "#ff7bac", dur: "7.8s", delay: "-3.4s", size: "w-[1.8cqw] h-[1.8cqw] rounded-full" },
  { left: "38%", color: "#4caf50", dur: "6.9s", delay: "-0.8s", size: "w-[2.4cqw] h-[1.3cqw]" },
  { left: "54%", color: "#e8332a", dur: "8.2s", delay: "-4.1s", size: "w-[2cqw] h-[1.4cqw]" },
  { left: "70%", color: "#2456c4", dur: "7.1s", delay: "-2.3s", size: "w-[1.9cqw] h-[1.9cqw] rounded-full" },
  { left: "84%", color: "#ffc933", dur: "6.6s", delay: "-5.0s", size: "w-[2.3cqw] h-[1.3cqw]" },
  { left: "92%", color: "#ff7bac", dur: "7.5s", delay: "-1.9s", size: "w-[1.7cqw] h-[1.7cqw] rounded-full" },
];

export function PartyScreen({ onParty }: { onParty: () => void }) {
  const cheer = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    partyAudio.unlock();
    partyAudio.pop();
    popBurst((r.left + r.width / 2) / window.innerWidth, (r.top + r.height * 0.35) / window.innerHeight, "#e8332a");
  };

  return (
    <>
      <div className="par par-bg" style={{ "--d": 0.6 } as CSSProperties}>
        <img
          src={partyBg}
          alt="Aarav's friends jump and cheer on the lawn under balloons and confetti"
          className="absolute inset-0 h-full w-full object-cover object-[50%_76%]"
          draggable={false}
        />
      </div>

      <div className="par" style={{ "--d": 2.2 } as CSSProperties}>
        <PopBalloon color="#4caf50" className="absolute -left-[5cqw] top-[36cqh] w-[15.5cqw]" style={{ "--b-dur": "4.9s" } as CSSProperties} />
        <PopBalloon
          color="#ff7bac"
          className="absolute -right-[4cqw] top-[40cqh] w-[14.5cqw]"
          style={{ "--b-dur": "5.6s", "--b-delay": "-1.6s" } as CSSProperties}
        />
      </div>

      {/* separate animated jumping Aarav sprite */}
      <div className="par" style={{ "--d": 1.75 } as CSSProperties}>
        <div
          aria-hidden
          className="ground-shadow-jump pointer-events-none absolute left-[34%] top-[61.5cqh] h-[2.1cqh] w-[32%] rounded-full bg-black/32 blur-[5px]"
        />
        <div className="absolute left-1/2 top-[22.5cqh] w-[60cqw] -translate-x-1/2">
          <button
            type="button"
            onClick={cheer}
            aria-label="Cheer with Aarav"
            className="char-interactive relative block w-full"
          >
            <img
              src={aaravJump}
              alt="Aarav jumping joyfully in a party hat"
              className="kid-jump block h-auto w-full select-none drop-shadow-[0_12px_16px_rgba(20,60,120,0.28)]"
              draggable={false}
            />
          </button>
        </div>
      </div>

      {/* gentle falling confetti */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {CONFETTI_BITS.map((c, i) => (
          <span
            key={i}
            className={`confetti-fall absolute top-0 rounded-[2px] ${c.size}`}
            style={{
              left: c.left,
              backgroundColor: c.color,
              "--fall-d": c.dur,
              "--fall-delay": c.delay,
            } as CSSProperties}
          />
        ))}
      </div>

      <div className="par" style={{ "--d": 1.25 } as CSSProperties}>
        <div className="absolute inset-x-[3cqw] top-[6cqh] text-center">
          <p className="rise toon-sm font-display text-[7cqw] leading-none text-ink" style={d(0.1)}>
            It's
          </p>
          <h1 className="rise toon font-display text-[14.5cqw] leading-[0.98] text-royal" style={d(0.22)}>
            Aarav's
          </h1>
          <div className="rise mt-[0.5cqw] flex items-baseline justify-center gap-[2.5cqw]" style={d(0.34)}>
            <span className="num-pulse toon font-display text-[17cqw] leading-none text-cherry">
              5<span className="align-super text-[8.5cqw]">th</span>
            </span>
            <span className="toon font-display text-[9.5cqw] leading-none text-royal">Birthday!</span>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-[6cqh] flex justify-center">
          <div className="pop" style={d(0.5)}>
            <div className="wiggle">
              <Ribbon onClick={onParty} className="text-[8cqw]">
                Let's Party!
              </Ribbon>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
