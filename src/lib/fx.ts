import confetti from "canvas-confetti";

export const PALETTE = ["#e8332a", "#ffc933", "#2456c4", "#4caf50", "#ff7bac", "#45b1f0"];

const base = { colors: PALETTE, disableForReducedMotion: true, zIndex: 120 };

export function openBurst() {
  confetti({ ...base, particleCount: 110, spread: 80, startVelocity: 42, origin: { x: 0.5, y: 0.72 } });
}

export function smallBurst(x = 0.5, y = 0.4) {
  confetti({ ...base, particleCount: 45, spread: 65, startVelocity: 30, scalar: 0.9, origin: { x, y } });
}

export function popBurst(x: number, y: number, color?: string) {
  confetti({
    ...base,
    colors: color ? [color, "#fff6e0", "#ffc933", "#ff7bac"] : PALETTE,
    particleCount: 28,
    spread: 110,
    startVelocity: 24,
    gravity: 0.9,
    scalar: 0.85,
    shapes: ["circle", "star"],
    origin: { x, y },
  });
}

export function partyBlast() {
  confetti({ ...base, particleCount: 140, spread: 100, startVelocity: 46, origin: { x: 0.5, y: 0.6 } });
  window.setTimeout(() => {
    confetti({ ...base, particleCount: 55, angle: 60, spread: 60, origin: { x: 0, y: 0.8 } });
    confetti({ ...base, particleCount: 55, angle: 120, spread: 60, origin: { x: 1, y: 0.8 } });
  }, 220);
  window.setTimeout(() => {
    confetti({ ...base, particleCount: 40, spread: 120, shapes: ["star"], scalar: 1.2, origin: { x: 0.5, y: 0.35 } });
  }, 480);
}

export function tadaBurst() {
  confetti({ ...base, particleCount: 90, spread: 90, origin: { x: 0.5, y: 0.5 } });
  window.setTimeout(() => {
    confetti({ ...base, particleCount: 60, spread: 130, shapes: ["star", "circle"], scalar: 1.1, origin: { x: 0.5, y: 0.4 } });
  }, 260);
}
