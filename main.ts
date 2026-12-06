// news-image-20261205 entry: copies the finished front page (entry.png,
// composed during the build session) to the output directory the grader
// provides. Node 22, standard library only. No network, no randomness,
// so every run writes the same bytes.

import { closeSync, copyFileSync, mkdirSync, openSync, readSync, statSync } from "node:fs";
import { join } from "node:path";

const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const SRC = new URL("./entry.png", import.meta.url);

mkdirSync(OUT, { recursive: true });
copyFileSync(SRC, join(OUT, "entry.png"));

// Confirm the copy landed whole: same byte count as the source.
if (statSync(join(OUT, "entry.png")).size !== statSync(SRC).size) {
  throw new Error("entry.png copy is incomplete");
}

// Local sanity check: the gate takes a whole PNG or JPEG of at most
// 1 MiB and 1024 by 1024 pixels. Read the PNG's IHDR and warn on stderr
// when the shipped picture is past a limit, so a local run shows it.
const fd = openSync(SRC, "r");
try {
  const head = Buffer.alloc(32);
  readSync(fd, head, 0, head.length, 0);
  const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const bytes = statSync(SRC).size;
  if (head.subarray(0, 8).equals(pngSig) && head.toString("ascii", 12, 16) === "IHDR") {
    const width = head.readUInt32BE(16);
    const height = head.readUInt32BE(20);
    if (bytes > 1048576) console.error(`entry.png is ${bytes} bytes (max 1048576)`);
    if (width > 1024 || height > 1024) console.error(`entry.png is ${width}x${height} (max 1024x1024)`);
  } else {
    console.error("entry.png is not a PNG");
  }
} finally {
  closeSync(fd);
}
