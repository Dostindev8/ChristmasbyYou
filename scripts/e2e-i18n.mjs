// E2E del selector de idioma en el estudio: plantilla se traduce, texto editado se respeta, carta en inglés.
// Uso: CHROME_PATH=... node scripts/e2e-i18n.mjs  (servidor en http://localhost:3100)
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, locale: "es-DO" });
const p = await ctx.newPage();
const errs = [];
p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
p.on("pageerror", (e) => errs.push(String(e)));
const ok = (cond, label) => { console.log(cond ? "OK  " : "FAIL", label); if (!cond) process.exitCode = 1; };
const switchTo = async (code) => { await p.getByRole("combobox", { name: /./ }).first().selectOption(code); await p.waitForTimeout(900); };

await p.goto(BASE + "/crear", { waitUntil: "networkidle" });
const msg = p.locator("textarea");
ok((await msg.inputValue()).startsWith("Gracias por ser mi hogar"), "plantilla en español al inicio");
await switchTo("en");
ok(/^Thank you for being my home/i.test(await msg.inputValue()), "plantilla pasa a inglés");
ok((await p.locator("html").getAttribute("lang")) === "en", "html lang=en");
await msg.fill("Mi mensaje personal que no debe cambiar.");
await switchTo("de");
ok((await msg.inputValue()) === "Mi mensaje personal que no debe cambiar.", "mensaje editado se conserva al cambiar de idioma");
await switchTo("en");
await msg.fill("Thank you, truly. Merry Christmas from my heart.");

await p.getByRole("button", { name: /Save to my Christmas/i }).first().click();
await p.waitForSelector("dialog[open]");
await p.getByLabel(/Your name/i).fill("Dostin");
await p.getByLabel(/recipient/i).first().fill("+1 809 555 0199");
await p.getByRole("checkbox", { name: /accept/i }).check();
await p.getByRole("button", { name: /Seal my letter/i }).click();
await p.waitForSelector(".save-done");
const url = await p.locator(".save-link").inputValue();
const wa = decodeURIComponent((await p.locator("a.btn-save").getAttribute("href")) ?? "");
ok(/\?lang=en$/.test(url), "enlace lleva ?lang=en");
ok(/A Christmas letter is waiting for you/.test(wa), "texto de WhatsApp en inglés");

// Quien abre el enlace lo ve en el idioma del remitente aunque su navegador sea español.
const ctx2 = await b.newContext({ viewport: { width: 390, height: 800 }, locale: "es-DO" });
const q = await ctx2.newPage();
await q.goto(url, { waitUntil: "networkidle" });
ok((await q.locator("html").getAttribute("lang")) === "en", "destinatario ve la carta en inglés (?lang)");
ok(!(await q.content()).includes("Thank you, truly"), "carta sellada no filtra el mensaje");
await ctx2.close();
console.log("errors:", JSON.stringify(errs));
await b.close();
