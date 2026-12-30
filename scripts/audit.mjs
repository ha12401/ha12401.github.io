// Checks the running site in a real browser (Microsoft Edge by default; set BROWSER_CHANNEL=chrome
// for Google Chrome): screenshots at three sizes, accessibility (axe-core), console errors,
// horizontal overflow, in-page links, the bottom tab bar, the search palette, the light theme,
// the particle figure and the scroll animations.
//
// Usage: npm run build && npm run preview   (in one terminal)
//        npm run audit [-- http://localhost:4321/]
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const url = process.argv[2] || "http://localhost:4321/";
const outDir = fileURLToPath(new URL("../.audit/", import.meta.url));
mkdirSync(outDir, { recursive: true });

const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "mobile", width: 390, height: 844 },
];

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "msedge" });
const problems = [];
const note = (where, message) => problems.push(`${where}: ${message}`);

for (const vp of viewports) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
  page.on("pageerror", (err) => errors.push(String(err)));

  const response = await page.goto(url, { waitUntil: "networkidle" });
  if (!response || response.status() !== 200) note(vp.name, `HTTP ${response?.status()}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${outDir}${vp.name}.png`, fullPage: true });

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (overflow > 0) note(vp.name, `page is ${overflow}px wider than the viewport`);

  const missing = await page.evaluate(() =>
    [...document.querySelectorAll('a[href^="#"]')]
      .map((a) => a.getAttribute("href"))
      .filter((href) => href.length > 1 && !document.getElementById(href.slice(1))),
  );
  if (missing.length) note(vp.name, `links to missing sections: ${missing.join(", ")}`);

  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "best-practice"]).analyze();
  for (const v of axe.violations) {
    note(vp.name, `axe ${v.impact} ${v.id}: ${v.help} (${v.nodes.length}x, e.g. ${v.nodes[0]?.target.join(" ")})`);
  }

  const nameOverflow = await page.evaluate(() => {
    const h1 = document.querySelector(".hero-name");
    return h1 ? h1.scrollWidth - h1.clientWidth : 0;
  });
  if (nameOverflow > 0) note(vp.name, `the name is ${nameOverflow}px wider than its box`);

  if (vp.name === "mobile") {
    // Bottom tab bar: choosing a tab jumps to the section and marks the tab as current.
    const tab = page.locator('[data-nav-link="projects"]');
    if (!(await tab.isVisible())) note(vp.name, "bottom tab bar not visible");
    else {
      await tab.click();
      await page.waitForTimeout(400);
      if (!page.url().endsWith("#projects")) note(vp.name, "tab did not jump to #projects");
      if ((await tab.getAttribute("aria-current")) !== "true") note(vp.name, "tab not marked current after jumping");
      await page.screenshot({ path: `${outDir}mobile-tabs.png` });
    }
  }

  if (vp.name === "desktop") {
    // Search palette: Ctrl+K opens it, typing filters, Enter jumps, Escape closes.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.keyboard.press("Control+k");
    const dialog = page.locator("[data-palette]");
    if (!(await dialog.isVisible())) note(vp.name, "Ctrl+K did not open the search palette");
    else {
      await page.keyboard.type("resea");
      const first = await page.locator('[role="option"]:not([hidden]) .opt-label').first().textContent();
      if (first !== "Research") note(vp.name, `palette: first match for "resea" was ${first}`);
      const showing = await page.locator('[role="option"]:visible').count();
      if (showing !== 1) note(vp.name, `palette: ${showing} options showing for "resea", expected 1`);
      const palAxe = await new AxeBuilder({ page }).include("[data-palette]").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      for (const v of palAxe.violations) note(vp.name, `palette axe ${v.id}: ${v.help}`);
      await page.screenshot({ path: `${outDir}palette.png` });
      await page.keyboard.press("Enter");
      await page.waitForTimeout(300);
      if (await dialog.isVisible()) note(vp.name, "palette did not close after Enter");
      if (!page.url().endsWith("#research")) note(vp.name, "palette did not jump to #research");
      await page.keyboard.press("/");
      if (!(await dialog.isVisible())) note(vp.name, '"/" did not open the palette');
      await page.keyboard.press("Escape");
      if (await dialog.isVisible()) note(vp.name, "Escape did not close the palette");
    }

    // Light theme: switch, check contrast again, switch back.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator("[data-theme-toggle]").first().click();
    await page.waitForTimeout(500);
    if ((await page.evaluate(() => document.documentElement.dataset.theme)) !== "light") note(vp.name, "theme button did not switch to light");
    else {
      const light = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      for (const v of light.violations) {
        note("light", `axe ${v.impact} ${v.id}: ${v.help} (${v.nodes.length}x, e.g. ${v.nodes[0]?.target.join(" ")})`);
      }
      await page.screenshot({ path: `${outDir}desktop-light.png`, fullPage: true });
      console.log(`light    1440x900  axe violations: ${light.violations.length}`);
      await page.reload({ waitUntil: "networkidle" });
      if ((await page.evaluate(() => document.documentElement.dataset.theme)) !== "light") note(vp.name, "light theme was not remembered after reload");
      await page.locator("[data-theme-toggle]").first().click();
    }
  }

  if (errors.length) note(vp.name, `console errors: ${errors.join(" | ")}`);
  console.log(`${vp.name.padEnd(8)} ${vp.width}x${vp.height}  axe violations: ${axe.violations.length}  overflow: ${overflow}px`);
  await context.close();
}

// With normal motion, every section must be revealed after scrolling to the bottom.
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= height; y += 500) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(900);
  const dots = await page.evaluate(() => {
    const c = document.querySelector(".field-canvas");
    const data = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    let lit = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 0) lit++;
    return lit;
  });
  if (dots < 2000) note("motion", `particle figure looks empty (${dots} lit pixels)`);
  const figure = await page.evaluate(() => document.querySelector("[data-field-name]")?.textContent);
  const hidden = await page.evaluate(() => [...document.querySelectorAll(".reveal:not(.is-visible)")].length);
  if (hidden) note("motion", `${hidden} elements never became visible`);
  const active = await page.evaluate(() => document.querySelector('[data-nav-link][aria-current="true"] .nav-label')?.textContent?.trim());
  console.log(`motion   reveal: ${hidden ? hidden + " hidden" : "all visible"}  active nav at bottom: ${active ?? "none"}  figure: ${figure} (${dots} lit pixels)`);
  await context.close();
}

await browser.close();
console.log(`\nScreenshots in ${outDir}`);
if (problems.length) {
  console.log(`\n${problems.length} problem(s):`);
  for (const p of problems) console.log(`  - ${p}`);
  process.exitCode = 1;
} else {
  console.log("\nNo problems found.");
}
