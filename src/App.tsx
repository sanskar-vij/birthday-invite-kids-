import type { CSSProperties } from "react";
import { Cake, CalendarDays, Clock, Gamepad2, MapPin, MousePointer2, PartyPopper, Wand2 } from "lucide-react";
import { Invite3D } from "./components/Invite3D";
import { Balloon, BalloonCluster, PopBalloon } from "./components/Balloons";
import { Countdown } from "./components/Countdown";
import { WoodSign, IconChip } from "./components/Wood";
import { PARTY } from "./lib/party";

const d = (v: number) => ({ "--d": `${v}s` } as CSSProperties);

function SkyBackdrop() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      {/* sun with slow rays */}
      <div className="absolute -top-32 -left-32 size-[420px]">
        <svg viewBox="0 0 200 200" className="ray-spin absolute inset-0 h-full w-full opacity-35">
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x="97" y="4" width="6" height="50" rx="3" fill="#ffde7a" transform={`rotate(${i * 30} 100 100)`} />
          ))}
        </svg>
        <div className="absolute inset-[27%] rounded-full bg-[radial-gradient(circle,#fff3c4_0%,#ffd84d_52%,rgba(255,216,77,0)_74%)]" />
      </div>

      {/* drifting clouds */}
      <div className="drift absolute top-[12%] left-[22%] h-10 w-44 rounded-full bg-white/70 blur-[3px]" />
      <div className="drift absolute top-[26%] right-[18%] h-12 w-60 rounded-full bg-white/60 blur-[4px]" style={{ animationDelay: "-18s" }} />
      <div className="drift absolute top-[58%] left-[8%] h-9 w-36 rounded-full bg-white/50 blur-[4px]" style={{ animationDelay: "-30s" }} />

      {/* twinkling sky sparkles */}
      {[
        { top: "18%", left: "34%", delay: "0s", size: "w-4" },
        { top: "30%", left: "66%", delay: "-1.1s", size: "w-5" },
        { top: "14%", left: "78%", delay: "-0.6s", size: "w-3.5" },
        { top: "52%", left: "28%", delay: "-1.9s", size: "w-3.5" },
        { top: "62%", left: "74%", delay: "-0.9s", size: "w-4" },
      ].map((s, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className={`twinkle absolute ${s.size}`}
          style={{ top: s.top, left: s.left, animationDelay: s.delay }}
        >
          <path d="M12 1 l2.4 7.6 L22 11 l-7.6 2.4 L12 21 l-2.4 -7.6 L2 11 l7.6 -2.4 z" fill="#fff7d1" />
        </svg>
      ))}

      {/* balloons */}
      <BalloonCluster className="absolute top-[14%] left-[3%] w-28 lg:w-36" style={{ animationDuration: "6.5s" }} />
      <BalloonCluster
        className="absolute top-[10%] right-[4%] w-24 lg:w-32"
        colors={["#2456c4", "#ff7bac", "#ffc933"]}
        style={{ animationDelay: "-2.2s", animationDuration: "7.4s" }}
      />

      {/* gently rising background helium balloons */}
      {[
        { left: "16%", color: "#ffc933", size: "w-10", dur: "19s", delay: "-4s" },
        { left: "31%", color: "#ff7bac", size: "w-8", dur: "23s", delay: "-11s" },
        { left: "68%", color: "#4caf50", size: "w-9", dur: "21s", delay: "-7s" },
        { left: "86%", color: "#e8332a", size: "w-10", dur: "18s", delay: "-14s" },
      ].map((b, i) => (
        <Balloon
          key={i}
          color={b.color}
          className={`balloon-rise pointer-events-none absolute bottom-0 opacity-75 ${b.size}`}
          style={{ left: b.left, "--rise-d": b.dur, "--rise-delay": b.delay } as CSSProperties}
        />
      ))}

      {/* rolling grass */}
      <svg viewBox="0 0 1440 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[16vh] w-full">
        <path d="M0 90 C240 30 480 130 720 80 C960 30 1200 120 1440 70 V200 H0 Z" fill="#8fd177" />
        <path d="M0 140 C260 90 520 170 780 130 C1040 90 1240 160 1440 120 V200 H0 Z" fill="#5cb85f" />
        <circle cx="210" cy="165" r="6" fill="#ffc933" />
        <circle cx="430" cy="180" r="5" fill="#ff7bac" />
        <circle cx="760" cy="172" r="6" fill="#e8332a" />
        <circle cx="1050" cy="182" r="5" fill="#ffc933" />
        <circle cx="1290" cy="168" r="6" fill="#ff7bac" />
      </svg>
    </div>
  );
}

export default function App() {
  return (
    <div className="grain sky-scene relative h-dvh w-full overflow-hidden">
      <SkyBackdrop />

      {/* interactive floating balloons (desktop) */}
      <div className="pointer-events-none fixed inset-0 z-20 hidden lg:block">
        <PopBalloon color="#4caf50" className="absolute right-[5%] bottom-[22%] w-14" style={{ "--b-dur": "5.0s" } as CSSProperties} />
        <PopBalloon
          color="#ff7bac"
          className="absolute left-[5%] bottom-[20%] w-12 opacity-95"
          style={{ "--b-dur": "5.6s", "--b-delay": "-1.6s" } as CSSProperties}
        />
      </div>

      <main className="relative z-10 h-full lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-20 lg:px-8 xl:gap-24 xl:px-14">
        {/* left: big playful headline (desktop) */}
        <aside className="hidden max-w-[400px] flex-col items-start justify-self-end lg:flex">
          <p className="enter font-script text-2xl text-bark" style={d(0.05)}>
            Psst… you're invited to
          </p>
          <h1 className="mt-2 font-display leading-[0.92]">
            <span className="enter toon block text-6xl text-royal xl:text-7xl" style={d(0.12)}>
              AARAV'S
            </span>
            <span className="enter toon block text-7xl text-cherry xl:text-8xl" style={d(0.22)}>
              5TH
            </span>
            <span className="enter toon block text-5xl text-royal xl:text-6xl" style={d(0.32)}>
              BIRTHDAY!
            </span>
          </h1>
          <div className="enter mt-6 flex flex-col gap-2" style={d(0.44)}>
            <span className="wood-surface pill-bob inline-flex w-fit items-center gap-2 rounded-full px-4 py-1.5 font-round text-sm font-extrabold text-bark">
              <CalendarDays size={15} className="text-cherrydeep" strokeWidth={2.8} />
              {PARTY.dayLabel}, {PARTY.dateLabel}
            </span>
            <span className="wood-surface pill-bob inline-flex w-fit items-center gap-2 rounded-full px-4 py-1.5 font-round text-sm font-extrabold text-bark">
              <Clock size={15} className="text-cherrydeep" strokeWidth={2.8} />
              {PARTY.timeLabel}
            </span>
            <span className="wood-surface pill-bob inline-flex w-fit items-center gap-2 rounded-full px-4 py-1.5 font-round text-sm font-extrabold text-bark">
              <MapPin size={15} className="text-cherrydeep" strokeWidth={2.8} />
              {PARTY.venue}, {PARTY.city}
            </span>
          </div>
          <p className="enter mt-6 flex items-center gap-2 font-round text-sm font-bold text-royaldeep" style={d(0.56)}>
            <MousePointer2 size={16} strokeWidth={2.6} />
            Drag the invite — it flips in 3D
          </p>
        </aside>

        {/* center: the 3D mobile invitation */}
        <Invite3D />

        {/* right: countdown + timeline (wide desktop) */}
        <aside className="nice-scroll hidden w-[300px] max-h-[86vh] justify-self-start overflow-y-auto pr-1 xl:block">
          <div className="enter" style={d(0.2)}>
            <WoodSign rotate={1.5} className="px-5 pb-5 pt-4 text-center">
              <p className="wood-text font-display text-lg">Party starts in</p>
              <Countdown size="lg" className="mt-3" />
            </WoodSign>
          </div>

          <div
            className="enter mt-5 rounded-2xl border-[3px] border-wooddeep bg-paper/95 p-4 shadow-[0_6px_0_#6e441a,0_14px_24px_rgba(60,30,5,0.25)]"
            style={d(0.34)}
          >
            <p className="flex items-center gap-2 font-display text-lg text-royal">
              <PartyPopper size={18} className="text-cherry" strokeWidth={2.6} />
              Party timeline
            </p>
            <div className="mt-3 flex flex-col gap-3">
              {(
                [
                  [Gamepad2, "green", "Games & Balloon Fun", "5:00 PM"],
                  [Wand2, "blue", "Magic Show", "6:00 PM"],
                  [Cake, "red", "Cake & Dinner", "7:00 PM"],
                ] as const
              ).map(([Icon, tone, label, time]) => (
                <div key={label} className="pill-bob flex items-center gap-3 rounded-xl px-1 py-0.5">
                  <IconChip tone={tone} className="size-9">
                    <Icon size={16} strokeWidth={2.6} />
                  </IconChip>
                  <div className="leading-tight">
                    <p className="font-round text-sm font-extrabold text-bark">{label}</p>
                    <p className="font-round text-xs font-bold text-bark/60">{time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="enter mt-4 text-center font-script text-lg text-bark/90" style={d(0.48)}>
            RSVP by {PARTY.rsvpBy} 💌
          </p>
        </aside>
      </main>

      <p className="absolute inset-x-0 bottom-2.5 z-10 hidden text-center font-round text-xs font-bold tracking-wide text-white/95 drop-shadow-[0_1px_2px_rgba(24,84,32,0.65)] lg:block">
        Made with 💛 for Aarav's big day · {PARTY.venue}, {PARTY.city}
      </p>
    </div>
  );
}
