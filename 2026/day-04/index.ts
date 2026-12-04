import { readInput, lines, time } from "../utils";

const INPUT = await readInput(import.meta.dir);
const WILDCARD = "?";

function getMinRepeatingPatternLength(barcode: string) {
  for (
    let patternLength = 1;
    patternLength <= barcode.length;
    patternLength++
  ) {
    const barcodeSlots = new Array(patternLength).fill(WILDCARD);
    let isWindowValid = true;

    for (let i = 0; i < barcode.length && isWindowValid; i++) {
      const char = barcode[i];

      if (char === WILDCARD) {
        continue;
      }

      const slot = i % patternLength;

      if (barcodeSlots[slot] === WILDCARD) {
        barcodeSlots[slot] = char;
      } else if (barcodeSlots[slot] !== char) {
        isWindowValid = false;
      }
    }

    if (isWindowValid) {
      return patternLength;
    }
  }
  return barcode.length;
}

function partOne() {
  return lines(INPUT).reduce(
    (sum, b) => sum + getMinRepeatingPatternLength(b),
    0,
  );
}

function partTwo() {
  return getMinRepeatingPatternLength(lines(INPUT).join(""));
}

time("Part 1", partOne);
time("Part 2", partTwo);
