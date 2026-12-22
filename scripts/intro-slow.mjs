// Conexión lenta: la carta NO debe verse antes que el fondo. Retrasa las imágenes de /_next/image y /scene.
// Uso: CHROME_PATH=... node scripts/intro-slow.mjs [retrasoMs=2500]
import { chromium } from "@playwright/test";

const delay = Number(process.argv[2] ?? 2500);
const out = (process.env.TEMP ?? ".") + "\\shots\\";
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: "es-DO" });
const p = await ctx.newPage();
await p.route(/\/(_next\/image|scene\/)/, async (route) => {
  await new Promise((r) => setTimeout(r, delay));
  await route.continue();
});
await p.goto(process.env.BASE_URL ?? "http://localhost:3100/", { waitUntil: "domcontentloaded" });
const t0 = Date.now();
const result = [];
for (const t of [600, 1800, delay + 800, delay + 2500, delay + 4200, delay + 5600]) {
  await p.waitForTimeout(Math.max(0, t - (Date.now() - t0)));
  const s = await p.evaluate(() => {
    const c = document.querySelector(".intro-cover");
    return { ready: document.querySelector(".intro")?.hasAttribute("data-ready") ?? null, coverOpacity: c ? +getComputedStyle(c).opacity : null };
  });
  result.push({ t, ...s });
  await p.screenshot({ path: `${out}slow-${t}.png` });
}
console.log(JSON.stringify(result));
await b.close();
