// Auditoría responsive: sin scroll horizontal, sin errores de consola, objetivos táctiles y menú.
// Uso: BASE_URL=http://localhost:3100 CHROME_PATH=... node scripts/responsive-audit.mjs [--shots]
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const WIDTHS = [320, 360, 390, 430, 768, 1024, 1280, 1366, 1440, 1536, 1600, 1920];
const ROUTES = ["/", "/crear", "/plantillas", "/ejemplos", "/nosotros", "/privacidad", "/contacto", "/legal/reglas", "/legal/reportar", "/terminos"];
const LANG = process.env.LANG_CODE ?? "es"; // es · en · pt · fr · de · it
const shots = process.argv.includes("--shots");
const out = (process.env.TEMP ?? ".") + "\\shots\\";

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
let problems = 0;
for (const w of WIDTHS) {
  const h = w < 600 ? 800 : w < 1100 ? 900 : 1000;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1024, locale: LANG });
  await ctx.addInitScript(() => sessionStorage.setItem("cbu-intro-seen", "1"));
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  for (const r of ROUTES) {
    await page.goto(BASE + r, { waitUntil: "networkidle" });
    await page.waitForTimeout(250);
    const m = await page.evaluate(() => {
      const de = document.documentElement;
      const vw = window.innerWidth;
      const wide = [...document.querySelectorAll("body *")]
        .filter((el) => {
          const b = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return b.width > 0 && cs.visibility !== "hidden" && cs.position !== "fixed" && (b.right > vw + 1 || b.left < -1) && !el.closest(".living-scene, .garland, .intro");
        })
        .slice(0, 3)
        .map((el) => el.tagName.toLowerCase() + "." + String(el.className).slice(0, 40));
      return { sw: de.scrollWidth, vw, wide };
    });
    if (m.sw > m.vw + 1 || m.wide.length) {
      problems++;
      console.log(`OVERFLOW ${w}px ${r}: scrollWidth=${m.sw} vw=${m.vw} ${m.wide.join(" | ")}`);
    }
  }
  if (w <= 430) {
    await page.goto(BASE + "/crear", { waitUntil: "networkidle" });
    const grid = await page.evaluate(() => {
      const items = [...document.querySelectorAll(".wraps > *")];
      const rows = new Set(items.map((i) => Math.round(i.getBoundingClientRect().top)));
      const small = [...document.querySelectorAll("button, a, select, input:not([type=hidden])")]
        .filter((el) => {
          const b = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return b.width > 0 && cs.visibility !== "hidden" && (b.height < 43.5 || b.width < 43.5) && !el.closest(".garland") && !el.classList.contains("skip");
        })
        .slice(0, 4)
        .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 30)}[${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}]`);
      return { items: items.length, rows: rows.size, small };
    });
    console.log(`studio ${w}px: wraps=${grid.items} filas=${grid.rows} pequeños=${grid.small.join(", ") || "ninguno"}`);
    await page.locator("button.nav-toggle").click();
    const links = await page.locator("#nav-main a").count();
    const visible = await page.locator("#nav-main a").evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height > 0).length);
    console.log(`menú ${w}px: enlaces=${links} visibles=${visible}`);
    if (links !== 7 || visible !== 7) problems++;
  }
  if (shots) {
    for (const r of ["/crear", "/privacidad", "/contacto"]) {
      await page.goto(BASE + r, { waitUntil: "networkidle" });
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${out}r-${w}-${r.replace(/\W/g, "")}.png`, fullPage: true });
    }
  }
  if (errors.length) {
    problems++;
    console.log(`CONSOLE ${w}px:`, [...new Set(errors)].slice(0, 3));
  }
  await ctx.close();
}
await browser.close();
console.log(`idioma: ${LANG}`);
console.log(problems === 0 ? "RESPONSIVE OK" : `PROBLEMAS: ${problems}`);
process.exit(problems === 0 ? 0 : 1);

