// Renders public/og.png (1200x630), the image shown when the site is shared on social media.
// Run it again after you change your name or role: npm run og
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { site, isPlaceholder } from "../src/data/site.ts";

// Fonts are embedded as data URLs: a page made with setContent cannot load files from disk.
const font = (pkg, file) => {
  const bytes = readFileSync(new URL(`../node_modules/@fontsource-variable/${pkg}/files/${file}`, import.meta.url));
  return `data:font/woff2;base64,${bytes.toString("base64")}`;
};

const [first, ...rest] = isPlaceholder(site.name) ? [site.role] : site.name.split(/\s+/);
const focus = site.focus.join(" · ");

const html = `<!doctype html><html><head><style>
@font-face { font-family: Display; src: url("${font("big-shoulders", "big-shoulders-latin-wght-normal.woff2")}") format("woff2"); font-weight: 100 900; }
@font-face { font-family: Inter; src: url("${font("inter", "inter-latin-wght-normal.woff2")}") format("woff2"); font-weight: 100 900; }
@font-face { font-family: Mono; src: url("${font("jetbrains-mono", "jetbrains-mono-latin-wght-normal.woff2")}") format("woff2"); font-weight: 100 900; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #1b2434; color: #e6edf7; font-family: Inter, sans-serif;
  display: flex; flex-direction: column; justify-content: space-between; padding: 64px 80px; position: relative; overflow: hidden; }
body::before { content: ""; position: absolute; inset: 0;
  background: radial-gradient(640px 420px at 90% 0%, rgb(54 214 236 / .14), transparent 70%),
    radial-gradient(520px 300px at 0% 100%, rgb(181 239 120 / .06), transparent 70%),
    linear-gradient(rgb(54 214 236 / .05) 1px, transparent 1px) 0 0 / 150px 150px,
    linear-gradient(90deg, rgb(54 214 236 / .05) 1px, transparent 1px) 0 0 / 150px 150px; }
.top, h1, .bottom { position: relative; }
.top { display: flex; justify-content: space-between; font-family: Mono; font-size: 20px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: #b9c5d8; }
.top b { color: #e6edf7; font-weight: 700; }
.sq { display: inline-block; width: 16px; height: 16px; background: #b5ef78; margin-right: 14px; vertical-align: -1px; }
h1 { font-family: Display; font-weight: 800; text-transform: uppercase; font-size: 172px; line-height: .84; letter-spacing: -.01em; }
h1 span { display: block; }
h1 .l2 { color: #36d6ec; }
.bottom { display: flex; justify-content: space-between; align-items: center; font-family: Mono; font-size: 20px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: #b9c5d8; border-top: 1px solid #2c3a52; padding-top: 26px; }
.mark { font-family: Display; font-weight: 800; font-size: 44px; letter-spacing: -.02em;
  background: linear-gradient(90deg, #36d6ec 52%, #b5ef78 52%); -webkit-background-clip: text; color: transparent; }
</style></head><body>
<div class="top"><span><b>${site.role}</b></span><span><i class="sq"></i>Portfolio</span></div>
<h1><span>${first}</span><span class="l2">${rest.join(" ")}</span></h1>
<div class="bottom"><span>${focus}</span><span class="mark">${first[0]}${rest[0]?.[0] ?? ""}</span></div>
</body></html>`;

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "msedge" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
const out = fileURLToPath(new URL("../public/og.png", import.meta.url));
await page.screenshot({ path: out });
await browser.close();
console.log(`wrote ${out}`);
