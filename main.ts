// The World in One Day — Friday 4 December 2026.
// Entry runner: hands the finished front page (entry.png, sitting next to
// this file) to the grader, in /output by default. Before handing it over,
// the picture is checked against everything the bounty demands: it must be
// a real PNG, exactly 1024 by 1024, no bigger than 1 MiB, and the copy the
// grader gets must match the original byte for byte.
//
// Node 22, standard library only. Nothing here reaches the network, rolls
// dice, or looks at a clock, so running it twice gives the same bytes.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576;
const SIDE = 1024;

const frontPage = fileURLToPath(new URL("entry.png", import.meta.url));
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const targetFile = join(targetDir, "entry.png");

function fail(reason: string): never {
  console.error(`news-image 4 Dec: ${reason}`);
  process.exit(1);
}

function fingerprint(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

if (!existsSync(frontPage)) {
  fail(`entry.png not found beside main.ts (looked in ${frontPage})`);
}

const original = statSync(frontPage);
if (original.size > MAX_BYTES) {
  fail(`entry.png is ${original.size} bytes, above the ${MAX_BYTES} byte cap`);
}

const data = readFileSync(frontPage);

// A PNG always begins with this eight-byte signature.
const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (data.length < 33 || !signature.every((byte, index) => data[index] === byte)) {
  fail("entry.png does not open with the PNG signature");
}

// The first chunk has to be IHDR; its width and height live at bytes 16-19
// and 20-23, stored big-endian, and the bounty wants the page at exactly
// 1024 by 1024 — no other size is accepted.
if (data.toString("ascii", 12, 16) !== "IHDR") {
  fail("entry.png has no IHDR chunk in first place");
}
const width = data.readUInt32BE(16);
const height = data.readUInt32BE(20);
if (width !== SIDE || height !== SIDE) {
  fail(`entry.png is ${width}x${height}, not the required ${SIDE}x${SIDE}`);
}

mkdirSync(targetDir, { recursive: true });
copyFileSync(frontPage, targetFile);

const delivered = statSync(targetFile);
if (delivered.size !== original.size) {
  fail(`delivered copy is ${delivered.size} bytes, source is ${original.size} bytes`);
}
if (fingerprint(targetFile) !== fingerprint(frontPage)) {
  fail("delivered copy is not byte-for-byte the same as entry.png");
}

console.log(`wrote ${targetFile} (${delivered.size} bytes, ${width}x${height})`);
