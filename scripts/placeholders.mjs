// Lists every [placeholder] still left in src/data/site.ts, with its line number.
import { readFileSync } from "node:fs";

const file = new URL("../src/data/site.ts", import.meta.url);
const lines = readFileSync(file, "utf8").split("\n");
const found = [];
lines.forEach((line, i) => {
  for (const match of line.matchAll(/"(\[[^\]"]*\])"/g)) found.push({ line: i + 1, text: match[1] });
});

if (found.length === 0) {
  console.log("No placeholders left in src/data/site.ts.");
} else {
  console.log(`${found.length} placeholders left in src/data/site.ts:\n`);
  for (const { line, text } of found) console.log(`  line ${String(line).padStart(3)}  ${text}`);
}
