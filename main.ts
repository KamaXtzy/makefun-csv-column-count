// Count CSV fields per line with the brief's byte scanner.
// Only three bytes matter: LF ends a line, a double-quote toggles the
// quoted flag (a doubled quote inside quotes is one literal quote and
// leaves the flag on), and a comma outside quotes starts a new field.
// Working on raw bytes keeps every other character — other scripts'
// commas and quotes, BOM, NUL, emoji — from meaning anything, and it
// is fast enough for the largest files in one pass.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const names = readdirSync(inputDir).filter((n) => n.endsWith(".in")).sort();
const name = names[0];
const data = readFileSync(join(inputDir, name));

const LF = 10;
const QUOTE = 34;
const COMMA = 44;

const out: string[] = [];
let fields = 1;
let inQuotes = false;
let sawByteOnLine = false;

for (let i = 0; i < data.length; i++) {
  const b = data[i];
  if (b === LF) {
    out.push(String(fields));
    fields = 1;
    inQuotes = false;
    sawByteOnLine = false;
  } else if (b === QUOTE) {
    sawByteOnLine = true;
    if (inQuotes && data[i + 1] === QUOTE) {
      i++; // doubled quote inside quotes: literal, flag stays on
    } else {
      inQuotes = !inQuotes;
    }
  } else if (b === COMMA) {
    sawByteOnLine = true;
    if (!inQuotes) fields++;
  } else {
    sawByteOnLine = true;
  }
}
// A final line without its trailing LF still counts; a file that ends
// with LF has already emitted its last (possibly empty) line above.
if (sawByteOnLine) out.push(String(fields));

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, name.replace(/\.in$/, ".out")), out.join("\n") + (out.length ? "\n" : ""));
