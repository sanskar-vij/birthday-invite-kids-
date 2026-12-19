import type { CSSProperties, MouseEvent } from "react";
import { ArrowRight } from "lucide-react";
import coverBg from "../assets/cover-bg.jpg";
import aaravRun from "../assets/aarav-run.png";
import puppyRun from "../assets/puppy-run.png";
import { WoodSign, WoodButton } from "../components/Wood";
import { PopBalloon } from "../components/Balloons";
import { popBurst } from "../lib/fx";
import { partyAudio } from "../lib/audio";

const d = (v: number) => ({ "--d": `${v}s` } as CSSProperties);

export function CoverScreen({ onOpen }: { onOpen: () => void }) {
  const cheer = (e: MouseEvent<HTMLButtonElement>, color: string) => {
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    partyAudio.unlock();
    partyAudio.pop();
    popBurst((r.left + r.width / 2) / window.innerWidth, (r.top + r.height * 0.35) / window.innerHeight, color);
  };

  return (
    <>
      <div className="par par-bg" style={{ "--d": 0.6 } as CSSProperties}>
        <img
          src={coverBg}
          alt="Sunny backyard lawn with a cream house, balloons, and flowers"
          className="absolute inset-0 h-full w-full object-cover object-[50%_55%]"
          draggable={false}
        />
      </div>

      {/* foreground interactive balloons */}
      <div className="par" style={{ "--d": 2.3 } as CSSProperties}>
        <PopBalloon color="#ffc933" className="absolute -left-[4cqw] top-[32cqh] w-[16cqw]" style={{ "--b-dur": "5.1s" } as CSSProperties} />
        <PopBalloon
          color="#2456c4"
          className="absolute -right-[5cqw] top-[28cqh] w-[18cqw]"
          style={{ "--b-dur": "5.8s", "--b-delay": "-2.1s" } as CSSProperties}
        />
      </div>

      {/* separate animated character image elements (Aarav + puppy) */}
      <div className="par" style={{ "--d": 1.65 } as CSSProperties}>
        {/* Aarav running */}
        <div className="absolute left-[4cqw] bottom-[10cqh] w-[54cqw]">
          <div
            aria-hidden
            className="ground-shadow pointer-events-none absolute -bottom-[1.2cqh] left-[16%] h-[2.2cqh] w-[68%] rounded-full bg-black/40 blur-[4px]"
          />
          <button
            type="button"
            onClick={(e) => cheer(e, "#e8332a")}
            aria-label="Say hi to Aarav"
            className="char-interactive relative block w-full"
          >
            <img
              src={aaravRun}
              alt="Aarav running happily toward you"
              className="kid-run block h-auto w-full select-none drop-shadow-[0_10px_14px_rgba(30,60,20,0.28)]"
              draggable={false}
            />
          </button>
        </div>

        {/* Fluffy white puppy trotting */}
        <div className="absolute right-[4cqw] bottom-[9.8cqh] w-[39cqw]">
          <div
            aria-hidden
            className="ground-shadow-pup pointer-events-none absolute -bottom-[1cqh] left-[14%] h-[1.9cqh] w-[72%] rounded-full bg-black/38 blur-[4px]"
          />
          <button
            type="button"
            onClick={(e) => cheer(e, "#ffc933")}
            aria-label="Pet the puppy"
            className="char-interactive relative block w-full"
          >
            <img
              src={puppyRun}
              alt="Aarav's fluffy white puppy trotting happily"
              className="puppy-trot block h-auto w-full select-none drop-shadow-[0_8px_12px_rgba(30,60,20,0.26)]"
              draggable={false}
            />
          </button>
        </div>
      </div>

      <div className="par" style={{ "--d": 1.3 } as CSSProperties}>
        <div className="absolute inset-x-[6cqw] top-[7.5cqh]">
          <div className="rise" style={d(0.15)}>
            <WoodSign rotate={-2} className="px-[5cqw] pb-[4.5cqw] pt-[4cqw] text-center">
              <p className="font-script wood-text text-[5.8cqw] leading-tight">You're Invited to</p>
              <h1 className="toon font-display text-[11.5cqw] leading-[0.98] text-cherry">My Birthday</h1>
              <p className="toon font-display text-[11.5cqw] leading-[1.05] text-royal">Party!</p>
              <div className="mt-[1.6cqw] flex items-center justify-center gap-[3cqw]" aria-hidden>
                <svg viewBox="0 0 24 24" className="w-[4.5cqw]">
                  <ellipse cx="12" cy="9" rx="7" ry="8" fill="#e8332a" />
                  <ellipse cx="9.5" cy="6" rx="2" ry="3" fill="#fff" opacity="0.5" />
                  <path d="M12 17 l-2.4 3 h4.8 z" fill="#b81f1f" />
                </svg>
                <svg viewBox="0 0 24 24" className="twinkle w-[5cqw]">
                  <path d="M12 2 l2.9 6.2 6.6.8 -4.9 4.6 1.3 6.6 -5.9 -3.3 -5.9 3.3 1.3 -6.6 -4.9 -4.6 6.6 -.8 z" fill="#ffc933" stroke="#c77f00" strokeWidth="1.4" />
                </svg>
                <svg viewBox="0 0 24 24" className="w-[4.5cqw]">
                  <ellipse cx="12" cy="9" rx="7" ry="8" fill="#2456c4" />
                  <ellipse cx="9.5" cy="6" rx="2" ry="3" fill="#fff" opacity="0.5" />
                  <path d="M12 17 l-2.4 3 h4.8 z" fill="#17398a" />
                </svg>
              </div>
            </WoodSign>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-[6.8cqh] flex justify-center">
          <div className="pop" style={d(0.55)}>
            <div className="wiggle">
              <WoodButton onClick={onOpen} className="cta-shine px-[8cqw] py-[2.8cqw] text-[6cqw]">
                Tap to Open
                <ArrowRight className="w-[5.5cqw]" strokeWidth={3.2} />
              </WoodButton>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
