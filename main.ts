import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const inputDirectory = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const inputName = readdirSync(inputDirectory)[0];
const data = readFileSync(join(inputDirectory, inputName));

// One pass over the bytes. Only space (0x20) and tab (0x09) are blanks and
// only LF (0x0a) ends a line; every other byte is copied exactly as read,
// so UTF-8 text, a byte-order mark and Unicode spaces all survive intact.
const output = Buffer.allocUnsafe(data.length);
let written = 0;
let lineHasContent = false;
let blankPending = false;

const length = data.length;
for (let index = 0; index < length; index++) {
  const byte = data[index];
  if (byte === 0x0a) {
    // A pending blank would be trailing whitespace: drop it.
    blankPending = false;
    lineHasContent = false;
    output[written++] = byte;
  } else if (byte === 0x20 || byte === 0x09) {
    // Remember at most one blank, and only once the line has content,
    // which trims the start of the line and collapses every run.
    if (lineHasContent) blankPending = true;
  } else {
    if (blankPending) {
      output[written++] = 0x20;
      blankPending = false;
    }
    output[written++] = byte;
    lineHasContent = true;
  }
}

mkdirSync(outputDirectory, { recursive: true });
const outputName = inputName.endsWith('.in') ? inputName.slice(0, -3) + '.out' : inputName + '.out';
writeFileSync(join(outputDirectory, outputName), output.subarray(0, written));
