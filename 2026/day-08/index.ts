import { readInput, lines, time } from "../utils";

const INPUT = lines(await readInput(import.meta.dir));

const SEED = INPUT[0].split(": ")[1].trim();
const START_INDEX = Number(INPUT[1].split(": ")[1].trim()) - 1;
const PASSWORD_LENGTH = Number(INPUT[2].split(": ")[1].trim());

function partOne() {
  let fullSeed = SEED;
  let numerator = 1;

  while (fullSeed.length < START_INDEX + PASSWORD_LENGTH) {
    const slice = fullSeed.slice(numerator - 1, numerator - 1 + numerator);

    const newPortion = [...slice].reverse().join("");

    fullSeed += newPortion;
    numerator++;
  }

  return fullSeed.slice(START_INDEX, START_INDEX + PASSWORD_LENGTH);
}

function partTwo() {
  const newStart = START_INDEX + 100_000_000_000_000 + 1;
  let password = "";

  for (let i = 0; i < PASSWORD_LENGTH; i++) {
    let position = newStart + i;

    while (position > SEED.length) {
      const extraLength = position - SEED.length;
      const step = Math.ceil((Math.sqrt(8 * extraLength + 1) - 1) / 2);
      const previousLength = SEED.length + (step * (step - 1)) / 2;
      const offset = position - previousLength;

      position = 2 * step - offset;
    }

    password += SEED[position - 1];
  }

  return password;
}

time("Part 1", partOne);
time("Part 2", partTwo);
