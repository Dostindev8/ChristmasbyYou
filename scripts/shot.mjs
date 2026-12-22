// Uso: node scripts/shot.mjs <ruta> <ancho> <alto> <salida.png> [fullPage] [chromium|webkit]
import { chromium, webkit } from "@playwright/test";

const [path = "/", w = "1586", h = "992", out = "shot.png", full = "0", engine = "chromium"] = process.argv.slice(2);
const base = process.env.BASE_URL ?? "http://localhost:3100";
const browser = await (engine === "webkit" ? webkit : chromium).launch(engine === "webkit" ? {} : { executablePath: process.env.CHROME_PATH });
const page = await browser.newPage({ locale: process.env.LANG_CODE ?? "es", viewport: { width: Number(w), height: Number(h) }, deviceScaleFactor: 1 });
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(base + path, { waitUntil: "networkidle" });
await page.waitForTimeout(1200);
await page.screenshot({ path: out, fullPage: full === "1" });
console.log(JSON.stringify({ out, errors }));
await browser.close();


