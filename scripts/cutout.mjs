import puppeteer from "puppeteer";
import fs from "fs";
import path from "path";

const jobs = [
  {
    in: "C:/Users/user/.gemini/antigravity/brain/970253fc-66dc-4116-ae6a-9592ce7352ef/aarav_run_raw_1797673558391.jpg",
    out: path.resolve("src/assets/aarav-run.png"),
    maxH: 760,
  },
  {
    in: "C:/Users/user/.gemini/antigravity/brain/970253fc-66dc-4116-ae6a-9592ce7352ef/puppy_run_raw_1797673607454.jpg",
    out: path.resolve("src/assets/puppy-run.png"),
    maxH: 520,
  },
  {
    in: "C:/Users/user/.gemini/antigravity/brain/970253fc-66dc-4116-ae6a-9592ce7352ef/aarav_jump_raw_1797673619123.jpg",
    out: path.resolve("src/assets/aarav-jump.png"),
    maxH: 760,
  },
];

const browser = await puppeteer.launch({
  headless: "new",
  executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

try {
  const page = await browser.newPage();
  for (const job of jobs) {
    const b64 = fs.readFileSync(job.in).toString("base64");
    const dataUrl = await page.evaluate(
      async ({ src, maxH }) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const scale = img.height > maxH ? maxH / img.height : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);

        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);

        const im = ctx.getImageData(0, 0, w, h);
        const d = im.data;

        let minX = w, minY = h, maxX = 0, maxY = 0;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            const r = d[i];
            const g = d[i + 1];
            const b = d[i + 2];

            // Chroma-key green dominance metric
            const maxRB = Math.max(r, b);
            const greenDiff = g - maxRB;

            if (greenDiff > 55 && g > 90) {
              d[i + 3] = 0;
            } else if (greenDiff > 18 && g > 70) {
              // Soft feathered alpha + green despill
              const t = 1 - (greenDiff - 18) / (55 - 18);
              d[i + 3] = Math.round(Math.max(0, Math.min(1, t)) * 255);
              d[i + 1] = Math.min(g, maxRB + 12);
            } else if (greenDiff > 0) {
              // Subtle fringe despill for hair/fur
              d[i + 1] = Math.min(g, maxRB + 8);
            }

            if (d[i + 3] > 20) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        ctx.putImageData(im, 0, 0);

        const pad = 6;
        minX = Math.max(0, minX - pad);
        minY = Math.max(0, minY - pad);
        maxX = Math.min(w - 1, maxX + pad);
        maxY = Math.min(h - 1, maxY + pad);

        const tw = Math.max(1, maxX - minX + 1);
        const th = Math.max(1, maxY - minY + 1);
        const out = document.createElement("canvas");
        out.width = tw;
        out.height = th;
        out.getContext("2d").drawImage(c, minX, minY, tw, th, 0, 0, tw, th);
        return out.toDataURL("image/png");
      },
      { src: `data:image/jpeg;base64,${b64}`, maxH: job.maxH }
    );

    const png = Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ""), "base64");
    fs.writeFileSync(job.out, png);
    console.log("Saved", job.out, `(${(png.length / 1024).toFixed(1)} KB)`);
  }
} finally {
  await browser.close();
}
