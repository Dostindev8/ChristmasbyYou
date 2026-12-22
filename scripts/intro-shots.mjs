import { chromium } from "@playwright/test";
const [w=1586,h=992,tag="d"] = process.argv.slice(2);
const out = process.env.TEMP + "\\shots\\";
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const ctx = await b.newContext({ viewport:{width:+w,height:+h}, hasTouch: +w<600, locale: process.env.LANG_CODE ?? "es" });
const p = await ctx.newPage();
const errs=[]; p.on("console",m=>{if(m.type()==="error")errs.push(m.text())}); p.on("pageerror",e=>errs.push(String(e)));
await p.goto("http://localhost:3100/",{waitUntil:"domcontentloaded"});
const t0=Date.now();
for (const t of [300,1200,2200,3200,3900,4800]) { await p.waitForTimeout(Math.max(0,t-(Date.now()-t0))); await p.screenshot({path:`${out}i-${tag}-${t}.png`}); }
await p.waitForTimeout(800);
await p.getByRole("button",{name:/Abrir Carta/}).click();
const t1=Date.now();
for (const t of [500,1000,1500,2000,2500,3300]) { await p.waitForTimeout(Math.max(0,t-(Date.now()-t1))); await p.screenshot({path:`${out}o-${tag}-${t}.png`}); }
console.log("phase after:", await p.locator(".exp").getAttribute("data-phase"));
console.log("audio pressed:", await p.locator(".audio-toggle").getAttribute("aria-pressed"));
// recarga: no repite
await p.reload({waitUntil:"networkidle"}); await p.waitForTimeout(600);
console.log("after reload phase:", await p.locator(".exp").getAttribute("data-phase"));
await p.getByRole("button",{name:"Ver intro de nuevo"}).click(); await p.waitForTimeout(500);
console.log("replay phase:", await p.locator(".exp").getAttribute("data-phase"));
await p.getByRole("button",{name:"Saltar"}).click(); await p.waitForTimeout(300);
console.log("skip phase:", await p.locator(".exp").getAttribute("data-phase"));
console.log("errors:", JSON.stringify(errs));
await b.close();
