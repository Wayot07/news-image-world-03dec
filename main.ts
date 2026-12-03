import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1048576;
const MAX_DIMENSION = 1024;
const PNG_MAGIC = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

// CRC-32 (ISO-HDLC), the checksum every PNG chunk carries.
const CRC_TABLE: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c;
}

function crc32(data: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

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
if (source.length < 33) {
  fail("entry.png is too short to hold a complete IHDR chunk");
}
if (source.readUInt32BE(29) !== crc32(source.subarray(12, 29))) {
  fail("entry.png IHDR chunk has a bad CRC");
}
const width = source.readUInt32BE(16);
const height = source.readUInt32BE(20);
if (width === 0 || height === 0) {
  fail("entry.png has a zero dimension");
}
if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
  fail(`entry.png is ${width}x${height}, over the 1024x1024 limit`);
}
// A whole PNG ends with a 12-byte IEND chunk: zero length, type
// "IEND", and the CRC of those type bytes. Anything else means the
// file is truncated or carries trailing junk.
if (source.length < 45) {
  fail("entry.png is too short to hold an IEND trailer chunk");
}
const trailer = source.subarray(source.length - 12);
if (
  trailer.readUInt32BE(0) !== 0 ||
  trailer.subarray(4, 8).toString("ascii") !== "IEND" ||
  trailer.readUInt32BE(8) !== crc32(Buffer.from("IEND", "ascii"))
) {
  fail("entry.png has no valid IEND trailer chunk");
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
