import puppeteer from "puppeteer";
import path from "path";
const url = "file://" + path.resolve("dist/index.html");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ headless: "new", args: ["--no-sandbox", "--force-device-scale-factor=1"] });
const page = await browser.newPage();
page.on("pageerror", (e) => console.log("PAGEERROR:", e.message));
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(url, { waitUntil: "networkidle0" });
await sleep(1500);

// instrument events
await page.evaluate(() => {
  window.__log = [];
  for (const t of ["pointerdown", "pointerup", "pointercancel", "click", "touchstart", "touchend"]) {
    document.addEventListener(t, (e) => {
      const el = e.target;
      window.__log.push(`${t} -> ${el.tagName}.${(el.className + "").slice(0, 40)} text=${(el.textContent || "").trim().slice(0, 18)}`);
    }, true);
  }
});

async function tapText(text) {
  const box = await page.evaluate((t) => {
    const el = [...document.querySelectorAll("button")].find((b) => b.textContent.trim().includes(t) && b.offsetParent !== null);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const at = document.elementFromPoint(cx, cy);
    return { x: cx, y: cy, at: at ? at.tagName + "." + (at.className + "").slice(0, 50) : "none", rect: { l: r.left, t: r.top, w: r.width, h: r.height } };
  }, text);
  console.log(text, "box:", JSON.stringify(box));
  if (box) await page.touchscreen.tap(box.x, box.y);
}

await tapText("Tap to Open");
await sleep(1400);
console.log("badge:", await page.evaluate(() => [...document.querySelectorAll("div")].find((d) => /^\d\/4$/.test(d.textContent.trim()))?.textContent));
await page.evaluate(() => (window.__log = []));
await tapText("Let's Party!");
await sleep(1400);
console.log("badge:", await page.evaluate(() => [...document.querySelectorAll("div")].find((d) => /^\d\/4$/.test(d.textContent.trim()))?.textContent));
console.log((await page.evaluate(() => window.__log)).join("\n"));
await browser.close();
