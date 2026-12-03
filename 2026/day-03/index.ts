import { readInput, lines, time } from "../utils";

const INPUT = lines(await readInput(import.meta.dir));
const TREE = "#";

const HEIGHT = INPUT.length;
const WIDTH = INPUT[0].length;

function partOne() {
  let count = 0;

  for (let i = 0; i < HEIGHT; i++) {
    for (let j = 0; j < WIDTH; j++) {
      const first = INPUT[i][j];
      if (first !== TREE) continue;

      const maxCheckSize = Math.min(HEIGHT - i, WIDTH - j);
      for (let k = 1; k < maxCheckSize; k++) {
        const second = INPUT[i + k][j];
        const third = INPUT[i][j + k];
        const fourth = INPUT[i + k][j + k];

        if (second === TREE && third === TREE && fourth === TREE) {
          count++;
        }
      }
    }
  }

  return count;
}

function partTwo() {
  let count = 0;

  for (let i = 0; i < HEIGHT; i++) {
    for (let j = 0; j < WIDTH; j++) {
      const first = INPUT[i][j];
      if (first !== TREE) continue;

      for (let tilt = 0; tilt <= j; tilt++) {
        const maxSize = Math.min(WIDTH - 1 - j, HEIGHT - 1 - i - tilt);

        for (let k = 1; k <= maxSize; k++) {
          const second = INPUT[i + tilt][j + k];
          const third = INPUT[i + k][j - tilt];
          const fourth = INPUT[i + k + tilt][j + k - tilt];

          if (second === TREE && third === TREE && fourth === TREE) {
            count++;
          }
        }
      }
    }
  }

  return count;
}

time("Part 1", partOne);
time("Part 2", partTwo);
