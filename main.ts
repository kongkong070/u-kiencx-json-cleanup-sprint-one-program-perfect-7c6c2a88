import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The judged text: a Node.js 22 program (standard library only) that
// reads a JSON array of objects from stdin, keeps the first record
// for each id, sorts survivors by ascending numeric id, and writes
// the resulting JSON array to stdout with every field preserved.
const entry = `// JSON cleanup: keep the first record per id, sort by numeric id.
import { readFileSync } from "node:fs";

const records = JSON.parse(readFileSync(0, "utf8"));
const seenIds = new Set();
const survivors = [];

// One O(n) pass: the first record seen for an id wins; later
// duplicates, whatever data they carry, are dropped. Records are
// kept whole, so every field is preserved exactly as read.
for (const record of records) {
  if (!seenIds.has(record.id)) {
    seenIds.add(record.id);
    survivors.push(record);
  }
}

// Compare numerically, never as strings and never by subtraction,
// so negative ids and large safe-integer ids order correctly.
survivors.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

// Exactly the resulting JSON array (an empty input gives []).
process.stdout.write(JSON.stringify(survivors) + "\\n");
`;

const outputDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
// Clear only the children: /output may be a bind mount, and removing
// the directory itself would fail with EBUSY in the grader.
for (const child of readdirSync(outputDir)) {
  rmSync(join(outputDir, child), { recursive: true, force: true });
}
writeFileSync(join(outputDir, "entry.txt"), entry, "utf8");
