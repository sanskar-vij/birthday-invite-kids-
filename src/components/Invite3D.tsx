import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as RPointerEvent, ReactNode } from "react";
import { ChevronLeft, ChevronRight, Share2, Volume2, VolumeX } from "lucide-react";
import { CoverScreen } from "../screens/CoverScreen";
import { PartyScreen } from "../screens/PartyScreen";
import { DetailsScreen } from "../screens/DetailsScreen";
import { RsvpScreen } from "../screens/RsvpScreen";
import { partyAudio } from "../lib/audio";
import { inviteShareText, loadMuted, saveMuted } from "../lib/party";
import { openBurst, partyBlast, popBurst, smallBurst } from "../lib/fx";
import { cn } from "../utils/cn";

function Face({ i, active, children }: { i: number; active: boolean; children: ReactNode }) {
  return (
    <section
      className="invite-face"
      style={{ "--i": i } as CSSProperties}
      data-active={active}
      aria-hidden={!active}
      inert={!active}
    >
      {children}
    </section>
  );
}

export function Invite3D() {
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const cubeRef = useRef<HTMLDivElement>(null);

  const [screen, setScreen] = useState(0);
  const screenRef = useRef(0);
  const [muted, setMuted] = useState(() => loadMuted());
  const mutedRef = useRef(muted);
  const [toast, setToast] = useState<{ id: number; msg: string } | null>(null);

  const dragRef = useRef({
    down: false,
    axis: null as null | "x" | "y",
    sx: 0,
    sy: 0,
    deg: 0,
    moved: false,
    vx: 0,
    lastX: 0,
    lastT: 0,
  });
  const tiltT = useRef({ x: 0, y: 0 });
  const gyroRef = useRef({ x: 0, y: 0 });
  const impulseRef = useRef({ x: 0, y: 0 });
  const halfRef = useRef(190);
  const flatRef = useRef(false);
  const reducedRef = useRef(false);
  const desktopRef = useRef(false);
  const celebratedRef = useRef(false);
  const [hasSwiped, setHasSwiped] = useState(false);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const showToast = useCallback((msg: string) => setToast({ id: Date.now(), msg }), []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const go = useCallback((n: number) => {
    const c = Math.max(0, Math.min(3, n));
    if (c === screenRef.current) return;
    const dir = c > screenRef.current ? 1 : -1;
    screenRef.current = c;
    setScreen(c);
    setHasSwiped(true);
    impulseRef.current.y = dir * 3.8;
    impulseRef.current.x = -1.6;
    partyAudio.whoosh();
    if (c === 1 && !celebratedRef.current) {
      celebratedRef.current = true;
      smallBurst(0.5, 0.35);
    }
  }, []);

  /* media flags */
  useEffect(() => {
    const mqR = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqD = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      reducedRef.current = mqR.matches;
      desktopRef.current = mqD.matches;
    };
    sync();
    mqR.addEventListener("change", sync);
    mqD.addEventListener("change", sync);
    return () => {
      mqR.removeEventListener("change", sync);
      mqD.removeEventListener("change", sync);
    };
  }, []);

  /* keep cube radius = half the stage width */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const w = stage.clientWidth || 380;
      halfRef.current = w / 2;
      stage.style.setProperty("--half", `${w / 2}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  /* optional device gyroscope tilt on mobile */
  useEffect(() => {
    const onOrient = (e: DeviceOrientationEvent) => {
      if (reducedRef.current || desktopRef.current) return;
      if (e.gamma == null || e.beta == null) return;
      gyroRef.current.y = Math.max(-7, Math.min(7, e.gamma * 0.22));
      gyroRef.current.x = Math.max(-5, Math.min(5, (e.beta - 45) * -0.14));
    };
    window.addEventListener("deviceorientation", onOrient);
    return () => window.removeEventListener("deviceorientation", onOrient);
  }, []);

  /* one rAF loop drives cube rotation, tilt, bob and parallax vars */
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let rot = 0;
    let tx = 0;
    let ty = 0;
    const loop = (t: number) => {
      const dt = Math.min(50, t - last);
      last = t;
      const stage = stageRef.current;
      const cube = cubeRef.current;
      const tilt = tiltRef.current;
      if (stage && cube && tilt) {
        const target = -screenRef.current * 90 + dragRef.current.deg;
        const kr = reducedRef.current ? 1 : 1 - Math.pow(0.0006, dt / 1000);
        rot += (target - rot) * kr;
        if (Math.abs(target - rot) < 0.01) rot = target;

        // Full 3D cube while turning; flatten once settled so hit-testing
        // on buttons is bulletproof in every browser (and cheaper to paint).
        const settled = dragRef.current.axis !== "x" && rot === target;
        if (settled !== flatRef.current) {
          flatRef.current = settled;
          const faces = Array.from(cube.children) as HTMLElement[];
          if (settled) {
            cube.style.transformStyle = "flat";
            cube.style.transform = "none";
            faces.forEach((f, idx) => {
              f.style.visibility = idx === screenRef.current ? "visible" : "hidden";
              f.style.transform = idx === screenRef.current ? "none" : "";
            });
          } else {
            cube.style.transformStyle = "";
            faces.forEach((f) => {
              f.style.visibility = "";
              f.style.transform = "";
            });
          }
        }
        if (!settled) {
          cube.style.transform = `translateZ(${-halfRef.current}px) rotateY(${rot}deg)`;
        }

        const idleY = reducedRef.current ? 0 : Math.sin(t / 1700) * 1.35;
        const idleX = reducedRef.current ? 0 : Math.cos(t / 2100) * 0.85;
        const decay = 1 - Math.pow(0.01, dt / 1000);
        impulseRef.current.x *= 1 - decay;
        impulseRef.current.y *= 1 - decay;
        const kt = 1 - Math.pow(0.002, dt / 1000);
        const goalX = tiltT.current.x + gyroRef.current.x + impulseRef.current.x + idleX;
        const goalY = tiltT.current.y + gyroRef.current.y + impulseRef.current.y + idleY;
        tx += (goalX - tx) * kt;
        ty += (goalY - ty) * kt;
        // Same gentle floating wobble on both mobile and desktop!
        const bob = reducedRef.current ? 0 : Math.sin(t / 1500) * (desktopRef.current ? 5 : 4);
        tilt.style.transform = `translateY(${bob.toFixed(2)}px) rotateX(${tx.toFixed(3)}deg) rotateY(${ty.toFixed(3)}deg)`;

        const px = Math.max(-18, Math.min(18, ty * 1.9 + dragRef.current.deg * 0.12));
        const py = Math.max(-14, Math.min(14, -tx * 1.9));
        stage.style.setProperty("--px", px.toFixed(2));
        stage.style.setProperty("--py", py.toFixed(2));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  /* keyboard */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.("input,textarea,select")) return;
      if (e.key === "ArrowRight") go(screenRef.current + 1);
      if (e.key === "ArrowLeft") go(screenRef.current - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    partyAudio.unlock();
    if (!mutedRef.current) partyAudio.startMusic();
    const t = e.target as HTMLElement;
    if (t.closest("input,textarea,select")) return;
    const d = dragRef.current;
    d.down = true;
    d.axis = null;
    d.sx = e.clientX;
    d.sy = e.clientY;
    d.deg = 0;
    d.moved = false;
    d.vx = 0;
    d.lastX = e.clientX;
    d.lastT = performance.now();
  };

  const onPointerMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    const stage = stageRef.current;
    if (!stage) return;
    if (d.down) {
      const dx = e.clientX - d.sx;
      const dy = e.clientY - d.sy;
      if (!d.axis && Math.hypot(dx, dy) > 7) {
        d.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        // Capture only once a horizontal drag is confirmed, so plain taps
        // still deliver their click to the button underneath.
        if (d.axis === "x") {
          try {
            stage.setPointerCapture(e.pointerId);
          } catch {
            /* older browsers */
          }
        }
      }
      if (d.axis === "x") {
        const w = stage.clientWidth || 1;
        let deg = (dx / w) * 90;
        const s = screenRef.current;
        if ((s === 0 && deg > 0) || (s === 3 && deg < 0)) deg *= 0.3;
        d.deg = Math.max(-100, Math.min(100, deg));
        if (Math.abs(dx) > 10) d.moved = true;
        const now = performance.now();
        const dtm = now - d.lastT;
        if (dtm > 0) {
          d.vx = (e.clientX - d.lastX) / dtm;
          d.lastX = e.clientX;
          d.lastT = now;
        }
      }
    } else if (e.pointerType === "mouse") {
      const r = stage.getBoundingClientRect();
      tiltT.current.y = ((e.clientX - r.left) / r.width - 0.5) * 12;
      tiltT.current.x = -((e.clientY - r.top) / r.height - 0.5) * 8;
    }
    if (d.down && e.pointerType !== "mouse") {
      const r = stage.getBoundingClientRect();
      tiltT.current.y = ((e.clientX - r.left) / r.width - 0.5) * 10;
      tiltT.current.x = -((e.clientY - r.top) / r.height - 0.5) * 7;
    }
  };

  const endDrag = () => {
    const d = dragRef.current;
    if (d.down && d.axis === "x") {
      const s = screenRef.current;
      let n = s;
      if (d.deg < -22 || d.vx < -0.45) n = s + 1;
      else if (d.deg > 22 || d.vx > 0.45) n = s - 1;
      go(n);
    }
    d.down = false;
    d.axis = null;
    d.deg = 0;
    tiltT.current.x = 0;
    tiltT.current.y = 0;
  };

  const toggleMute = () => {
    const n = !muted;
    setMuted(n);
    saveMuted(n);
    partyAudio.setMuted(n);
    if (!n) {
      partyAudio.unlock();
      partyAudio.startMusic();
      partyAudio.click();
    }
  };

  const share = async () => {
    partyAudio.click();
    const text = inviteShareText();
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Aarav's 5th Birthday!", text, url });
      } catch {
        /* user cancelled */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      showToast("Invite copied! Share the joy 🎈");
    } catch {
      showToast("Share this page with friends! 🎈");
    }
  };

  const openInvite = () => {
    celebratedRef.current = true;
    partyAudio.unlock();
    if (!mutedRef.current) partyAudio.startMusic();
    partyAudio.pop();
    openBurst();
    go(1);
  };

  const letsParty = () => {
    partyBlast();
    partyAudio.tada();
    go(2);
  };

  return (
    <div className="relative">
      <div
        ref={stageRef}
        className="invite-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={() => {
          if (!dragRef.current.down) {
            tiltT.current.x = 0;
            tiltT.current.y = 0;
          }
        }}
        onClick={(e) => {
          const target = e.target as HTMLElement | null;
          if (!target || target.closest("button,input,textarea,select,a")) return;
          popBurst(e.clientX / window.innerWidth, e.clientY / window.innerHeight);
          impulseRef.current.x += (e.clientY / window.innerHeight - 0.5) * -2.2;
          impulseRef.current.y += (e.clientX / window.innerWidth - 0.5) * 2.2;
        }}
        onClickCapture={(e) => {
          if (dragRef.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            dragRef.current.moved = false;
          }
        }}
        role="group"
        aria-label={`Birthday invitation, page ${screen + 1} of 4`}
      >
        <div ref={tiltRef} className="invite-tilt">
          <div ref={cubeRef} className="invite-cube">
            <Face i={0} active={screen === 0}>
              <CoverScreen onOpen={openInvite} />
            </Face>
            <Face i={1} active={screen === 1}>
              <PartyScreen onParty={letsParty} />
            </Face>
            <Face i={2} active={screen === 2}>
              <DetailsScreen onRsvp={() => go(3)} toast={showToast} />
            </Face>
            <Face i={3} active={screen === 3}>
              <RsvpScreen toast={showToast} />
            </Face>
          </div>
        </div>

        {/* chrome overlays */}
        <div className="invite-top absolute left-1/2 z-20 -translate-x-1/2 rounded-full border-2 border-white/85 bg-gradient-to-b from-[#5f8df0] to-[#1d47a8] px-3.5 py-0.5 font-display text-sm text-white shadow-[0_3px_8px_rgba(20,40,110,0.4)]">
          {screen + 1}/4
        </div>
        <button
          type="button"
          onClick={share}
          aria-label="Share this invitation"
          title="Share invite"
          className="invite-top press absolute left-2.5 z-20 grid size-9 place-items-center rounded-full border-2 border-wooddeep bg-cream/95 text-bark shadow-[0_3px_0_#6e441a]"
        >
          <Share2 size={15} strokeWidth={2.8} />
        </button>
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? "Turn sound on" : "Mute all sound"}
          aria-pressed={!muted}
          title={muted ? "Sound off" : "Sound on"}
          className={cn(
            "invite-top press absolute right-2.5 z-20 grid size-9 place-items-center rounded-full border-2 border-wooddeep shadow-[0_3px_0_#6e441a]",
            muted ? "bg-cream/95 text-bark/50" : "bg-sun text-bark"
          )}
        >
          {muted ? <VolumeX size={16} strokeWidth={2.8} /> : <Volume2 size={16} strokeWidth={2.8} />}
        </button>

        <div className="invite-dots absolute left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to page ${i + 1}`}
              onClick={() => {
                partyAudio.click();
                go(i);
              }}
              className={cn(
                "h-2.5 rounded-full border transition-all duration-300",
                screen === i
                  ? "w-6 border-wooddeep bg-sun shadow-[0_1px_3px_rgba(90,50,0,0.5)]"
                  : "w-2.5 border-bark/40 bg-white/75 hover:bg-white"
              )}
            />
          ))}
        </div>

        {!hasSwiped && screen === 0 && (
          <div className="pointer-events-none absolute right-3 bottom-3 z-20 flex items-center gap-0.5 rounded-full bg-royaldeep/45 px-2.5 py-0.5 font-round text-[10px] font-extrabold text-white backdrop-blur-[2px] lg:hidden">
            <span className="swipe-nudge inline-block">←</span>
            <span>Swipe</span>
          </div>
        )}

        {toast && (
          <div
            key={toast.id}
            className="enter absolute bottom-12 left-1/2 z-30 -translate-x-1/2 rounded-full border-2 border-wooddeep bg-cream px-4 py-1.5 font-round text-sm font-bold whitespace-nowrap text-bark shadow-[0_6px_16px_rgba(60,30,5,0.35)]"
          >
            {toast.msg}
          </div>
        )}
      </div>

      {/* desktop arrows + hint */}
      <button
        type="button"
        aria-label="Previous page"
        disabled={screen === 0}
        onClick={() => {
          partyAudio.click();
          go(screen - 1);
        }}
        className="press absolute top-1/2 -left-16 hidden size-11 -translate-y-1/2 place-items-center rounded-full border-[3px] border-wooddeep bg-cream text-bark shadow-[0_5px_0_#6e441a] disabled:pointer-events-none disabled:opacity-40 lg:grid"
      >
        <ChevronLeft strokeWidth={3} />
      </button>
      <button
        type="button"
        aria-label="Next page"
        disabled={screen === 3}
        onClick={() => {
          partyAudio.click();
          go(screen + 1);
        }}
        className="press absolute top-1/2 -right-16 hidden size-11 -translate-y-1/2 place-items-center rounded-full border-[3px] border-wooddeep bg-cream text-bark shadow-[0_5px_0_#6e441a] disabled:pointer-events-none disabled:opacity-40 lg:grid"
      >
        <ChevronRight strokeWidth={3} />
      </button>
      <p className="pointer-events-none absolute inset-x-0 -bottom-8 hidden whitespace-nowrap text-center font-round text-xs font-extrabold tracking-wide text-white/95 drop-shadow-[0_1px_2px_rgba(24,84,32,0.65)] lg:block">
        Drag the card or use ← → keys
      </p>
    </div>
  );
}
