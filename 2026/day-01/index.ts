import { readInput, lines, time } from "../utils";

const INPUT = lines(await readInput(import.meta.dir));
const frequencyDict = INPUT.reduce(
  (acc, curr) => {
    acc[curr] = (acc[curr] ?? 0) + 1;
    return acc;
  },
  {} as Record<string, number>,
);

function partOne() {
  const topThree = Object.entries(frequencyDict)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  return topThree.reduce((sum, [key, _]) => sum * Number(key), 1);
}

function partTwo() {
  const bottomThree = Object.entries(frequencyDict)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 3);

  return bottomThree.reduce((sum, [key, _]) => sum * Number(key), 1);
}

time("Part 1", partOne);
time("Part 2", partTwo);
