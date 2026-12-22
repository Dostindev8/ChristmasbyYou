import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createCipheriv, randomBytes } from "node:crypto";
import { deflateRawSync } from "node:zlib";
const env = Object.fromEntries(readFileSync(".env.local","utf8").trim().split(/\r?\n/).map(l=>l.split(/=(.*)/s).slice(0,2)));
const key = env.MESSAGE_ENCRYPTION_KEY;
const seal=(plain,aad)=>{const iv=randomBytes(12);const c=createCipheriv("aes-256-gcm",Buffer.from(key,"hex"),iv);c.setAAD(Buffer.from(aad));const ct=Buffer.concat([c.update(plain),c.final()]);return Buffer.concat([iv,c.getAuthTag(),ct]).toString("base64url")};
const meta=seal(Buffer.from(JSON.stringify({v:1,w:"letter",r:new Date(Date.now()-2*864e5).toISOString(),c:new Date(Date.now()-9*864e5).toISOString(),p:"x"+Date.now()})),"meta");
const body=seal(deflateRawSync(Buffer.from(JSON.stringify({m:"Feliz Navidad, de corazón. Gracias por todo.",s:"Dostin",a:false}))),meta);
const pastToken=`${meta}.${body}`;

const last4 = String(Math.floor(1000 + Math.random() * 9000)); // número nuevo en cada corrida (tope de 2 cartas por número)
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const ctx = await b.newContext({ viewport:{width:1280,height:800}, locale: "es-DO" });
const p = await ctx.newPage();
const errs=[]; p.on("console",m=>{if(m.type()==="error")errs.push(m.text())}); p.on("pageerror",e=>errs.push(String(e)));
await p.goto("http://localhost:3100/crear",{waitUntil:"networkidle"});
await p.locator("textarea").fill("UNICO-4471 mensaje privado de prueba");
await p.getByRole("button",{name:/Guardar en mi Navidad/}).first().click();
await p.waitForSelector("dialog[open]");
await p.getByLabel("Tu nombre").fill("Dostin");
await p.getByLabel(/WhatsApp del destinatario/).fill(`+1 809 555 ${last4}`);
await p.getByRole("checkbox",{name:/Acepto/}).check();
await p.screenshot({path:process.env.TEMP+"\\shots\\modal.png"});
await p.getByRole("button",{name:"Sellar mi carta"}).click();
await p.waitForSelector(".save-done");
const url = await p.locator(".save-link").inputValue();
const wa = await p.locator("a.btn-save").getAttribute("href");
console.log("url:",url.slice(0,60)+"…", "len", url.length);
console.log("wa:",wa.slice(0,80));
await p.screenshot({path:process.env.TEMP+"\\shots\\done.png"});
// Página sellada
const html = await (await ctx.request.get(url)).text();
console.log("sealed leaks message?", html.includes("UNICO-4471"), "noindex:", /noindex/.test(html));
await p.goto(url,{waitUntil:"networkidle"}); await p.waitForTimeout(800);
console.log("countdown:", (await p.locator(".countdown").innerText()).replace(/\s+/g," "));
await p.screenshot({path:process.env.TEMP+"\\shots\\sealed.png"});
// Tercera y cuarta carta mismo número
for (let i=0;i<2;i++){ const r=await ctx.request.post("http://localhost:3100/api/cartas",{data:{wrap:"box",message:"hola",senderName:"A",anonymous:false,phone:`+1809555${last4}`,sendDate:"dec-25",acceptTerms:true}}); console.log("extra",i,r.status(),(await r.json()).code ?? "ok"); }
// Página abierta (token con fecha pasada)
await p.goto(`http://localhost:3100/c/${pastToken}`,{waitUntil:"networkidle"});
await p.screenshot({path:process.env.TEMP+"\\shots\\cover.png"});
await p.getByRole("button",{name:/Abrir Carta/}).click();
await p.waitForTimeout(900); await p.screenshot({path:process.env.TEMP+"\\shots\\opening.png"});
await p.waitForSelector(".reader-letter",{timeout:6000}); await p.waitForTimeout(1300);
await p.screenshot({path:process.env.TEMP+"\\shots\\open.png"});
console.log("message shown:", await p.locator(".reader-letter .msg").innerText());
console.log("music toggle pressed:", await p.locator(".audio-toggle").getAttribute("aria-pressed"));
await p.getByRole("button",{name:/Reportar/}).click(); await p.getByRole("button",{name:"Confirmar"}).click();
await p.waitForSelector("text=Gracias por avisarnos");
await p.goto(`http://localhost:3100/c/${pastToken}`,{waitUntil:"networkidle"});
console.log("after report:", (await p.locator("h1").innerText()));
const r404 = await ctx.request.get("http://localhost:3100/c/basura"); console.log("invalid:", r404.status());
console.log("errors:", JSON.stringify(errs));
await b.close();

