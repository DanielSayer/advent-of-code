import { readInput, time, mod } from "../utils";

const INPUT = await readInput(import.meta.dir);

const WAYPOINTS = "roygbv";

function step(from: number, to: number) {
  return mod(to - from - 1, WAYPOINTS.length) + 1;
}

function partOne() {
  let distance = 0;
  let position = 0;

  for (const instruction of INPUT) {
    const nextPostition = WAYPOINTS.indexOf(instruction);
    distance += step(position, nextPostition);
    position = nextPostition;
  }

  return distance;
}

function partTwo() {
  const counts = Array(6).fill(0);
  for (const instruction of INPUT) {
    counts[WAYPOINTS.indexOf(instruction)]++;
  }

  let position = 0;
  let distance = 0;

  for (let i = 0; i < WAYPOINTS.length; i++) {
    const c = mod(-i, WAYPOINTS.length); // 0,5,4,3,2,1 = r,v,b,g,y,o
    if (!counts[c]) continue;
    distance += step(position, c) + (counts[c] - 1) * 6;
    position = c;
  }
  return distance;
}

time("Part 1", partOne);
time("Part 2", partTwo);
