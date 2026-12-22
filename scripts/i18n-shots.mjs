// Capturas por idioma: portada del intro y página de inicio. Uso: node scripts/i18n-shots.mjs [ancho] [alto]
// Salida: %TEMP%\shots\l-<lang>-<ancho>-{cover,home}.png
import { chromium } from "@playwright/test";

const [w = "390", h = "844"] = process.argv.slice(2);
const out = (process.env.TEMP ?? ".") + "\\shots\\";
const base = process.env.BASE_URL ?? "http://localhost:3100";
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
for (const lang of ["es", "en", "pt", "fr", "de", "it"]) {
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: +w < 600, locale: lang });
  const p = await ctx.newPage();
  const errs = [];
  p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(base + "/", { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(4600);
  await p.screenshot({ path: `${out}l-${lang}-${w}-cover.png` });
  await p.evaluate(() => sessionStorage.setItem("cbu-intro-seen", "1"));
  await p.goto(base + "/", { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}l-${lang}-${w}-home.png` });
  console.log(lang, "html lang:", await p.locator("html").getAttribute("lang"), "errors:", JSON.stringify(errs));
  await ctx.close();
}
await b.close();
