import puppeteer from "puppeteer";
import { mkdirSync } from "fs";
import path from "path";

const shots = path.resolve("shots");
mkdirSync(shots, { recursive: true });
const url = "file://" + path.resolve("dist/index.html");
const errors = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function clickText(page, text) {
  const ok = await page.evaluate((t) => {
    const els = [...document.querySelectorAll("button")];
    const el = els.find((b) => b.textContent.trim().includes(t) && b.offsetParent !== null);
    if (el) {
      el.click();
      return true;
    }
    return false;
  }, text);
  if (!ok) throw new Error("Button not found: " + text);
}

async function tapText(page, text) {
  const box = await page.evaluate((t) => {
    const els = [...document.querySelectorAll("button")];
    const el = els.find((b) => b.textContent.trim().includes(t) && b.offsetParent !== null);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, text);
  if (!box) throw new Error("Tap target not found: " + text);
  await page.touchscreen.tap(box.x, box.y);
}

async function tapAria(page, aria) {
  const box = await page.evaluate((a) => {
    const el = document.querySelector(`button[aria-label='${a}']`);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, aria);
  if (!box) throw new Error("Aria target not found: " + aria);
  await page.touchscreen.tap(box.x, box.y);
}

const badge = (page) =>
  page.evaluate(() => {
    const els = [...document.querySelectorAll("div")];
    const b = els.find((d) => /^\d\/4$/.test(d.textContent.trim()));
    return b ? b.textContent.trim() : "?";
  });

const browser = await puppeteer.launch({
  headless: "new",
  args: ["--no-sandbox", "--disable-setuid-sandbox", "--autoplay-policy=no-user-gesture-required", "--force-device-scale-factor=1"],
});

try {
  /* ---------- MOBILE ---------- */
  const page = await browser.newPage();
  page.on("pageerror", (e) => errors.push("mobile pageerror: " + e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push("mobile console: " + m.text());
  });
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await sleep(1600);
  await page.screenshot({ path: shots + "/m1-cover.png" });
  console.log("cover badge:", await badge(page));

  // cube transform sanity
  const cubeT = await page.evaluate(() => document.querySelector(".invite-cube")?.style.transform);
  console.log("cube transform:", cubeT);

  await tapText(page, "Tap to Open");
  await sleep(1300);
  console.log("after open badge:", await badge(page));
  await page.screenshot({ path: shots + "/m2-party.png" });

  await tapText(page, "Let's Party!");
  await sleep(1300);
  console.log("after party badge:", await badge(page));
  await page.screenshot({ path: shots + "/m3-details.png" });

  await clickText(page, "RSVP");
  await sleep(1300);
  await page.screenshot({ path: shots + "/m4-rsvp.png" });

  await clickText(page, "I'll Be There!");
  await sleep(500);
  await page.type("input[placeholder='Your name']", "Meera");
  await clickText(page, "Confirm");
  await sleep(900);
  await page.screenshot({ path: shots + "/m5-rsvp-done.png" });
  const saved = await page.evaluate(() => localStorage.getItem("aarav5-rsvp"));
  console.log("saved rsvp:", saved);

  // swipe back (drag right) on the stage
  await page.mouse.move(200, 300);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(200 + i * 20, 302, { steps: 2 });
  await page.mouse.up();
  await sleep(1100);
  console.log("after swipe-right badge:", await badge(page));

  // dots nav to page 1
  await page.evaluate(() => {
    const dots = [...document.querySelectorAll("button[aria-label^='Go to page']")];
    dots[0].click();
  });
  await sleep(1100);
  console.log("after dot nav badge:", await badge(page));

  // mute toggle (real tap)
  await tapAria(page, "Mute all sound");
  await sleep(250);
  console.log("muted stored:", await page.evaluate(() => localStorage.getItem("aarav5-muted")));
  await tapAria(page, "Turn sound on");
  await sleep(250);
  console.log("unmuted stored:", await page.evaluate(() => localStorage.getItem("aarav5-muted")));

  // reload → rsvp persists, edit response flow
  await page.reload({ waitUntil: "domcontentloaded" });
  await sleep(1200);
  await page.evaluate(() => {
    const dots = [...document.querySelectorAll("button[aria-label^='Go to page']")];
    dots[3].click();
  });
  await sleep(1200);
  await page.screenshot({ path: shots + "/m6-persist.png" });
  await clickText(page, "Edit response");
  await sleep(400);
  await clickText(page, "Can't Make It");
  await sleep(700);
  await page.screenshot({ path: shots + "/m7-decline.png" });
  console.log("decline saved:", await page.evaluate(() => localStorage.getItem("aarav5-rsvp")));

  /* ---------- DESKTOP ---------- */
  const desk = await browser.newPage();
  desk.on("pageerror", (e) => errors.push("desktop pageerror: " + e.message));
  desk.on("console", (m) => {
    if (m.type() === "error") errors.push("desktop console: " + m.text());
  });
  await desk.setViewport({ width: 1440, height: 900 });
  await desk.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await sleep(1800);
  await desk.mouse.move(900, 380); // tilt
  await sleep(600);
  await desk.screenshot({ path: shots + "/d1-cover.png" });

  // keyboard navigation
  await desk.keyboard.press("ArrowRight");
  await sleep(1000);
  console.log("desktop after ArrowRight:", await badge(desk));
  await desk.screenshot({ path: shots + "/d2-party.png" });
  await desk.keyboard.press("ArrowRight");
  await sleep(1000);
  await desk.screenshot({ path: shots + "/d3-details.png" });
  await desk.keyboard.press("ArrowRight");
  await sleep(1000);
  await desk.screenshot({ path: shots + "/d4-rsvp.png" });

  // mid-drag capture to prove 3D rotation renders both faces
  await desk.mouse.move(720, 450);
  await desk.mouse.down();
  for (let i = 1; i <= 6; i++) await desk.mouse.move(720 + i * 18, 452, { steps: 2 });
  await sleep(120);
  await desk.screenshot({ path: shots + "/d5-middrag.png" });
  await desk.mouse.up();
  await sleep(1000);
  console.log("desktop after drag-right:", await badge(desk));

  // overflow check
  const overflow = await desk.evaluate(() => ({
    bodyW: document.body.scrollWidth,
    winW: window.innerWidth,
    bodyH: document.body.scrollHeight,
    winH: window.innerHeight,
  }));
  console.log("desktop overflow:", JSON.stringify(overflow));

  console.log("ERRORS:", errors.length ? errors : "none");
} finally {
  await browser.close();
}
