import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1048576;
const MAX_DIMENSION = 1024;
const PNG_MAGIC = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

function fail(message: string): never {
  process.stderr.write(`error: ${message}\n`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  fail("MAKEFUN_OUTPUT_DIR is not set");
}

const here = dirname(fileURLToPath(import.meta.url));
const srcPath = join(here, "entry.png");

let source: Buffer;
try {
  source = readFileSync(srcPath);
} catch {
  fail(`cannot read ${srcPath}`);
}

if (source.length > MAX_BYTES) {
  fail(`entry.png is ${source.length} bytes, over the 1 MiB limit`);
}
if (!source.subarray(0, 8).equals(PNG_MAGIC)) {
  fail("entry.png is not a PNG file (bad magic bytes)");
}
if (source.subarray(12, 16).toString("ascii") !== "IHDR") {
  fail("entry.png has no IHDR chunk where one is expected");
}
const width = source.readUInt32BE(16);
const height = source.readUInt32BE(20);
if (width === 0 || height === 0) {
  fail("entry.png has a zero dimension");
}
if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
  fail(`entry.png is ${width}x${height}, over the 1024x1024 limit`);
}

mkdirSync(outDir, { recursive: true });
const destPath = join(outDir, "entry.png");
copyFileSync(srcPath, destPath);

const copied = readFileSync(destPath);
if (!copied.equals(source)) {
  fail("copied entry.png differs from the source bytes");
}
if (copied.length !== source.length) {
  fail("copied entry.png size differs from the source");
}

const sha256 = createHash("sha256").update(source).digest("hex");
console.log(
  `entry.png: ${source.length} bytes, ${width}x${height}, sha256 ${sha256}`,
);
