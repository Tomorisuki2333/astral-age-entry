// main.ts — the entrypoint make.fun runs in its sandbox.
//
// The video itself (video.mp4) was made before entering, on the entrant's
// own machine, by make-video.mjs. What the sandbox program hands in is the
// keyframes sheet: this copies keyframes.jpg, sitting beside this file in
// the repository, to /output/entry.png and prints that path.
//
// Node 22 standard library only; no network, no dependencies.

import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const sheet = join(here, 'keyframes.jpg');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const out = join(outDir, 'entry.png');

mkdirSync(outDir, { recursive: true });
copyFileSync(sheet, out);
console.log(out);
