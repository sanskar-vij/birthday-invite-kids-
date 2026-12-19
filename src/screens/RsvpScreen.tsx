import { useState } from "react";
import type { CSSProperties } from "react";
import { CalendarPlus, Check, Minus, Plus, X } from "lucide-react";
import rsvpPoster from "../assets/scene-rsvp.jpg";
import { WoodSign, WoodButton } from "../components/Wood";
import { MapCard } from "../components/MapCard";
import { PARTY, downloadIcs, loadRsvp, saveRsvp, type Rsvp } from "../lib/party";
import { partyAudio } from "../lib/audio";
import { tadaBurst } from "../lib/fx";
import { PopBalloon } from "../components/Balloons";

const d = (v: number) => ({ "--d": `${v}s` } as CSSProperties);

export function RsvpScreen({ toast }: { toast: (m: string) => void }) {
  const [initial] = useState(() => loadRsvp());
  const [rsvp, setRsvp] = useState<Rsvp | null>(initial);
  const [form, setForm] = useState(false);
  const [name, setName] = useState(initial?.name ?? "");
  const [guests, setGuests] = useState(Math.max(1, initial?.guests || 2));
  const [shake, setShake] = useState(false);

  const confirmYes = () => {
    if (!name.trim()) {
      setShake(true);
      window.setTimeout(() => setShake(false), 500);
      partyAudio.pop();
      toast("Please tell us your name 😊");
      return;
    }
    const r: Rsvp = { status: "yes", name: name.trim(), guests, at: Date.now() };
    saveRsvp(r);
    setRsvp(r);
    setForm(false);
    tadaBurst();
    partyAudio.tada();
    toast(`Woohoo! See you there, ${r.name}! 🎉`);
  };

  const decline = () => {
    const r: Rsvp = { status: "no", name: name.trim() || "Friend", guests: 0, at: Date.now() };
    saveRsvp(r);
    setRsvp(r);
    setForm(false);
    partyAudio.aww();
    toast("We'll miss you 💙");
  };

  const reset = (toForm: boolean) => {
    saveRsvp(null);
    setRsvp(null);
    setForm(toForm);
    partyAudio.click();
  };

  return (
    <>
      <div className="par par-bg" style={{ "--d": 0.6 } as CSSProperties}>
        <video
          src="/rsvp-bg.mp4"
          poster={rsvpPoster}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-label="Aarav and his puppy look up at the sky as the puppy wags its tail"
          className="absolute inset-0 h-full w-full select-none object-cover object-[50%_96%]"
        />
      </div>

      <div className="par" style={{ "--d": 2.2 } as CSSProperties}>
        <PopBalloon color="#ffc933" className="absolute -left-[4cqw] top-[44cqh] w-[14.5cqw]" style={{ "--b-dur": "5.3s" } as CSSProperties} />
        <PopBalloon
          color="#4caf50"
          className="absolute -right-[5cqw] top-[40cqh] w-[15.5cqw]"
          style={{ "--b-dur": "5.7s", "--b-delay": "-2.4s" } as CSSProperties}
        />
      </div>

      <div className="par" style={{ "--d": 1.25 } as CSSProperties}>
        <div className="absolute inset-x-[5.5cqw] top-[5cqh] bottom-[20cqh] flex flex-col">
          <div className="rise flex min-h-0 max-h-full" style={d(0.12)}>
            <WoodSign rotate={-1} className="flex min-h-0 max-h-full w-full flex-col px-[4.6cqw] pb-[2.8cqw] pt-[2.5cqw] text-center">
              <h2 className="toon font-display text-[10.8cqw] leading-none text-cherry">RSVP</h2>

              <div className="nice-scroll pe mt-[1.2cqw] min-h-0 overflow-y-auto px-[0.5cqw] pb-[0.8cqw]">
                {rsvp?.status === "yes" && (
                  <div className="pop">
                    <p className="toon-sm font-display text-[6.8cqw] leading-tight text-success">Woohoo, {rsvp.name}!</p>
                    <p className="mt-[0.8cqw] text-[4cqw] font-bold leading-snug text-bark">
                      See you on {PARTY.dateLabel} · {rsvp.guests} {rsvp.guests === 1 ? "guest" : "guests"} 🎈
                    </p>
                    <div className="mt-[2cqw] flex items-center justify-center gap-[3cqw]">
                      <WoodButton
                        onClick={() => {
                          downloadIcs();
                          partyAudio.pop();
                          toast("Party saved to calendar 📅");
                        }}
                        className="px-[4cqw] py-[1.6cqw] text-[3.8cqw]"
                      >
                        <CalendarPlus className="w-[4cqw]" strokeWidth={2.8} />
                        Calendar
                      </WoodButton>
                      <button
                        type="button"
                        onClick={() => reset(false)}
                        className="wood-link pe text-[3.8cqw] font-extrabold"
                      >
                        Edit response
                      </button>
                    </div>
                  </div>
                )}

                {rsvp?.status === "no" && (
                  <div className="pop">
                    <p className="toon-sm font-display text-[6.2cqw] leading-tight text-royal">We'll miss you!</p>
                    <p className="mt-[0.8cqw] text-[4cqw] font-bold leading-snug text-bark">
                      Aww… thanks for letting us know 💙
                    </p>
                    <button
                      type="button"
                      onClick={() => reset(true)}
                      className="btn-glossy-green press pe mt-[2cqw] w-full rounded-full py-[2cqw] font-display text-[4.5cqw] text-white"
                    >
                      Actually, I'll come! 🎉
                    </button>
                    <button
                      type="button"
                      onClick={() => reset(false)}
                      className="wood-link pe mt-[1.4cqw] text-[3.6cqw] font-extrabold"
                    >
                      Edit response
                    </button>
                  </div>
                )}

                {!rsvp && !form && (
                  <div className="pop">
                    <p className="text-[4.1cqw] font-bold leading-snug text-bark">
                      Kindly confirm your presence
                      <br />
                      by <span className="font-extrabold text-cherrydeep">{PARTY.rsvpBy}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setForm(true);
                        partyAudio.click();
                      }}
                      className="btn-glossy-green cta-shine press pe mt-[2.2cqw] flex w-full items-center justify-center gap-[2.2cqw] rounded-full py-[2.1cqw] font-display text-[5cqw] text-white"
                    >
                      <span className="grid size-[6cqw] place-items-center rounded-full bg-white/25">
                        <Check className="w-[3.9cqw]" strokeWidth={3.5} />
                      </span>
                      I'll Be There!
                    </button>
                    <button
                      type="button"
                      onClick={decline}
                      className="btn-glossy-red press pe mt-[1.8cqw] flex w-full items-center justify-center gap-[2.2cqw] rounded-full py-[2.1cqw] font-display text-[5cqw] text-white"
                    >
                      <span className="grid size-[6cqw] place-items-center rounded-full bg-white/25">
                        <X className="w-[3.9cqw]" strokeWidth={3.5} />
                      </span>
                      Can't Make It
                    </button>
                  </div>
                )}

                {!rsvp && form && (
                  <div className="pop text-left">
                    <p className="text-center text-[4.4cqw] font-extrabold text-bark">Yay! Who's coming? 🥳</p>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={24}
                      placeholder="Your name"
                      aria-label="Your name"
                      className={`field pe mt-[1.8cqw] w-full px-[3.5cqw] py-[2cqw] text-[4.2cqw] ${shake ? "animate-[shake_0.4s_ease]" : ""}`}
                    />
                    <div className="mt-[1.8cqw] flex items-center justify-between">
                      <span className="text-[4.1cqw] font-extrabold text-bark">Guests</span>
                      <div className="flex items-center gap-[2.5cqw]">
                        <button
                          type="button"
                          aria-label="Fewer guests"
                          onClick={() => {
                            setGuests((g) => Math.max(1, g - 1));
                            partyAudio.click();
                          }}
                          className="wood-surface press pe grid size-[7.6cqw] place-items-center rounded-full text-bark"
                        >
                          <Minus className="w-[3.8cqw]" strokeWidth={3.2} />
                        </button>
                        <span className="w-[7cqw] text-center font-display text-[5.8cqw] text-bark tabular-nums">{guests}</span>
                        <button
                          type="button"
                          aria-label="More guests"
                          onClick={() => {
                            setGuests((g) => Math.min(8, g + 1));
                            partyAudio.click();
                          }}
                          className="wood-surface press pe grid size-[7.6cqw] place-items-center rounded-full text-bark"
                        >
                          <Plus className="w-[3.8cqw]" strokeWidth={3.2} />
                        </button>
                      </div>
                    </div>
                    <div className="mt-[2.2cqw] flex items-center gap-[3cqw]">
                      <button
                        type="button"
                        onClick={confirmYes}
                        className="btn-glossy-green press pe flex-1 rounded-full py-[2.1cqw] font-display text-[4.6cqw] text-white"
                      >
                        Confirm 🎉
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setForm(false);
                          partyAudio.click();
                        }}
                        className="wood-link pe text-[3.8cqw] font-extrabold"
                      >
                        Back
                      </button>
                    </div>
                  </div>
                )}

                <div className="mt-[2.2cqw] border-t-2 border-dashed border-wooddeep/50 pt-[1.8cqw]">
                  <p className="wood-text font-display text-[4.5cqw]">Find Us Here</p>
                  <MapCard className="mt-[1.3cqw]" onOpen={() => partyAudio.click()} />
                  <p className="mt-[1cqw] text-[3.3cqw] font-extrabold text-cream [text-shadow:0_1px_2px_rgba(60,30,5,0.75)]">
                    Tap the map for directions ✨
                  </p>
                </div>
              </div>
            </WoodSign>
          </div>
        </div>
      </div>
    </>
  );
}
