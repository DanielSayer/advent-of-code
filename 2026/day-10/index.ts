import { readInput, blocks, grid, time } from "../utils";

const REGIONS = blocks(await readInput(import.meta.dir)).map(grid);

type Position = [number, number];

const DIRECTIONS: Position[] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

function positionKey([row, column]: Position) {
  return `${row},${column}`;
}

function findAll(map: string[][], character: string) {
  const positions: Position[] = [];

  map.forEach((line, row) => {
    line.forEach((tile, column) => {
      if (tile === character) {
        positions.push([row, column]);
      }
    });
  });

  return positions;
}

function distancesFrom(map: string[][], start: Position) {
  const distances = new Map<string, number>([[positionKey(start), 0]]);
  const queue: Position[] = [start];

  while (queue.length > 0) {
    const [row, column] = queue.shift()!;
    const distance = distances.get(positionKey([row, column]))!;

    for (const [rowStep, columnStep] of DIRECTIONS) {
      const neighbour: Position = [row + rowStep, column + columnStep];
      const tile = map[neighbour[0]]?.[neighbour[1]];

      if (tile === undefined || tile === "#") continue;
      if (distances.has(positionKey(neighbour))) continue;

      distances.set(positionKey(neighbour), distance + 1);
      queue.push(neighbour);
    }
  }

  return distances;
}

function solveIndividually(map: string[][]) {
  const robots = findAll(map, "@");
  const shelters = findAll(map, "S");

  const stepsToShelter = robots.map((robot) => {
    const distances = distancesFrom(map, robot);

    return shelters.map(
      (shelter) => distances.get(positionKey(shelter)) ?? Infinity,
    );
  });

  const bestByUsedShelters = new Map<number, number>();

  function cheapestAssignment(robotIndex: number, usedShelters: number): number {
    if (robotIndex === robots.length) return 0;

    if (bestByUsedShelters.has(usedShelters)) {
      return bestByUsedShelters.get(usedShelters)!;
    }

    let cheapest = Infinity;

    for (let shelterIndex = 0; shelterIndex < shelters.length; shelterIndex++) {
      const shelterBit = 1 << shelterIndex;
      if (usedShelters & shelterBit) continue;

      const totalSteps =
        stepsToShelter[robotIndex][shelterIndex] +
        cheapestAssignment(robotIndex + 1, usedShelters | shelterBit);

      cheapest = Math.min(cheapest, totalSteps);
    }

    bestByUsedShelters.set(usedShelters, cheapest);
    return cheapest;
  }

  return cheapestAssignment(0, 0);
}

function broadcast(
  map: string[][],
  robots: Position[],
  [rowStep, columnStep]: Position,
): Position[] {
  return robots.map(([row, column]) => {
    const nextRow = row + rowStep;
    const nextColumn = column + columnStep;

    if (map[nextRow][nextColumn] === "#") {
      return [row, column];
    }

    return [nextRow, nextColumn];
  });
}

function solveBroadcast(map: string[][]) {
  const distanceToShelter = new Map<string, number>();

  for (const shelter of findAll(map, "S")) {
    for (const [cell, distance] of distancesFrom(map, shelter)) {
      const currentBest = distanceToShelter.get(cell) ?? Infinity;
      distanceToShelter.set(cell, Math.min(distance, currentBest));
    }
  }

  const stateKey = (robots: Position[]) => robots.map(positionKey).join("|");

  const minimumStepsLeft = (robots: Position[]) =>
    Math.max(...robots.map((robot) => distanceToShelter.get(positionKey(robot))!));

  type State = { robots: Position[]; steps: number };

  const startRobots = findAll(map, "@");
  const fewestStepsTo = new Map([[stateKey(startRobots), 0]]);
  const buckets: State[][] = [];

  buckets[minimumStepsLeft(startRobots)] = [{ robots: startRobots, steps: 0 }];

  for (let estimatedTotal = 0; estimatedTotal < buckets.length; estimatedTotal++) {
    const bucket = buckets[estimatedTotal] ?? [];

    while (bucket.length > 0) {
      const { robots, steps } = bucket.pop()!;

      if (fewestStepsTo.get(stateKey(robots))! < steps) continue;
      if (minimumStepsLeft(robots) === 0) return steps;

      for (const direction of DIRECTIONS) {
        const movedRobots = broadcast(map, robots, direction);
        const movedKey = stateKey(movedRobots);
        const nextSteps = steps + 1;

        if ((fewestStepsTo.get(movedKey) ?? Infinity) <= nextSteps) continue;

        fewestStepsTo.set(movedKey, nextSteps);

        const nextEstimate = nextSteps + minimumStepsLeft(movedRobots);
        buckets[nextEstimate] ??= [];
        buckets[nextEstimate].push({ robots: movedRobots, steps: nextSteps });
      }
    }
  }

  throw new Error("no solution");
}

function partOne() {
  return REGIONS.map(solveIndividually).reduce((product, steps) => product * steps, 1);
}

function partTwo() {
  return REGIONS.map(solveBroadcast).reduce((product, steps) => product * steps, 1);
}

time("Part 1", partOne);
time("Part 2", partTwo);
