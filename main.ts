// news-image-20261204 v2 — "THE WORLD IN ONE DAY"
// Entry program: it takes the finished front page that ships next to this
// file and places an exact copy of it where the grader expects it, after
// checking the picture is the one the bounty asks for.
//
// Nothing here reaches the network and nothing here is random, so two runs
// of this program always produce the same bytes.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// The gate only accepts a whole PNG or JPEG of at most 1 MiB and
// 1024 by 1024 pixels. This entry is a 1024x1024 PNG.
const LIMIT_BYTES = 1024 * 1024;
const WANT_W = 1024;
const WANT_H = 1024;

const sourcePng = fileURLToPath(new URL("entry.png", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const dest = join(outDir, "entry.png");

function abort(reason: string): never {
  console.error(`news-image-20261204 v2: ${reason}`);
  process.exit(1);
}

function digest(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

if (!existsSync(sourcePng)) {
  abort(`entry.png is not next to main.ts (looked at ${sourcePng})`);
}

const sourceStat = statSync(sourcePng);
if (sourceStat.size > LIMIT_BYTES) {
  abort(`entry.png is ${sourceStat.size} bytes, over the ${LIMIT_BYTES} byte limit`);
}

const bytes = readFileSync(sourcePng);

// Every PNG opens with this eight-byte signature; anything else is not a PNG.
const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (bytes.length < 33 || !signature.every((b, i) => bytes[i] === b)) {
  abort("entry.png does not start with the PNG signature");
}

// The first chunk must be IHDR; its width and height live at offsets
// 16..19 and 20..23 as big-endian 32-bit numbers. Read them straight out
// of the header rather than trusting any other metadata.
if (bytes.toString("ascii", 12, 16) !== "IHDR") {
  abort("entry.png has no IHDR chunk where a PNG keeps one");
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width !== WANT_W || height !== WANT_H) {
  abort(`entry.png is ${width}x${height}, expected ${WANT_W}x${WANT_H}`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(sourcePng, dest);

const written = statSync(dest);
if (written.size !== sourceStat.size) {
  abort(`copy is ${written.size} bytes, source is ${sourceStat.size} bytes`);
}
if (digest(dest) !== digest(sourcePng)) {
  abort("copy differs from entry.png byte for byte");
}

console.log(`wrote ${dest} (${written.size} bytes, ${width}x${height})`);
