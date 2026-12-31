/**
 * Prints the CV page to public/resume.pdf.
 * Usage: npm run build && npm run preview (in another terminal), then npm run resume [url]
 */
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";

const url = process.argv[2] || "http://localhost:4321/resume/";
const out = fileURLToPath(new URL("../public/resume.pdf", import.meta.url));

const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage();
await page.goto(url, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.emulateMedia({ media: "print" });
await page.pdf({ path: out, format: "A4", printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log(`Wrote ${out}`);
