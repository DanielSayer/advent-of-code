import { readInput, lines, time } from "../utils";

type Point = [number, number];

type Operation =
  | { type: "at"; point: Point }
  | { type: "offset"; from: string; delta: Point }
  | { type: "between"; first: string; second: string };

type Instruction = [name: string, operation: Operation];

const INPUT = await readInput(import.meta.dir);
const instructions = lines(INPUT)
  .filter((line) => line.trim())
  .map(parseInstruction);

function parseInstruction(line: string): Instruction {
  const at = line.match(/^([A-Z]+) is at ([+-]?\d+),([+-]?\d+)$/);
  if (at) {
    const [, name, x, y] = at;
    return [name, { type: "at", point: [Number(x), Number(y)] }];
  }

  const offset = line.match(
    /^([A-Z]+) is ([+-]?\d+),([+-]?\d+) from ([A-Z]+)$/,
  );
  if (offset) {
    const [, name, dx, dy, from] = offset;
    return [name, { type: "offset", from, delta: [Number(dx), Number(dy)] }];
  }

  const between = line.match(/^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/);
  if (between) {
    const [, name, first, second] = between;
    return [name, { type: "between", first, second }];
  }

  throw new Error(`Invalid location instruction: ${line}`);
}

function partOne() {
  const operations = new Map(instructions);
  const resolved = new Map<string, Point>();
  const visiting = new Set<string>();

  function resolve(name: string): Point {
    const cached = resolved.get(name);
    if (cached) return cached;

    const operation = operations.get(name);
    if (!operation) throw new Error(`Missing instruction for ${name}`);
    if (visiting.has(name)) throw new Error(`Circular dependency at ${name}`);
    visiting.add(name);

    let point: Point;
    switch (operation.type) {
      case "at":
        point = operation.point;
        break;
      case "offset": {
        const [x, y] = resolve(operation.from);
        const [dx, dy] = operation.delta;
        point = [x + dx, y + dy];
        break;
      }
      case "between": {
        const [x1, y1] = resolve(operation.first);
        const [x2, y2] = resolve(operation.second);
        point = [(x1 + x2) / 2, (y1 + y2) / 2];
        break;
      }
    }

    visiting.delete(name);
    resolved.set(name, point);
    return point;
  }

  return resolve("SHOVEL").join(",");
}

const EPSILON = 1e-10;

function getLocationNames(instructions: Instruction[]) {
  const names = new Set<string>();
  for (const [name, operation] of instructions) {
    names.add(name);
    if (operation.type === "offset") names.add(operation.from);
    if (operation.type === "between") {
      names.add(operation.first);
      names.add(operation.second);
    }
  }

  return names;
}

function buildEquations(
  instructions: Instruction[],
  columns: Map<string, number>,
) {
  const xColumn = columns.size;
  const yColumn = xColumn + 1;
  return instructions.map(([name, operation]) => {
    const row = new Float64Array(columns.size + 2);
    const column = columns.get(name)!;
    switch (operation.type) {
      case "at":
        row[column] = 1;
        [row[xColumn], row[yColumn]] = operation.point;
        break;
      case "offset":
        row[column] = 1;
        row[columns.get(operation.from)!] -= 1;
        [row[xColumn], row[yColumn]] = operation.delta;
        break;
      case "between":
        row[column] = 2;
        row[columns.get(operation.first)!] -= 1;
        row[columns.get(operation.second)!] -= 1;
        break;
    }
    return row;
  });
}

function findPivot(
  equations: Float64Array[],
  firstRow: number,
  column: number,
) {
  let best = firstRow;
  for (let i = firstRow + 1; i < equations.length; i++) {
    if (Math.abs(equations[i][column]) > Math.abs(equations[best][column])) {
      best = i;
    }
  }
  return best;
}

function solveLastLocation(
  equations: Float64Array[],
  locationCount: number,
): Point | undefined {
  const target = locationCount - 1;
  let pivotIndex = 0;
  for (
    let column = 0;
    column <= target && pivotIndex < equations.length;
    column++
  ) {
    const bestIndex = findPivot(equations, pivotIndex, column);
    const pivot = equations[bestIndex];
    if (Math.abs(pivot[column]) < EPSILON) continue;
    if (column === target) {
      return [
        pivot[locationCount] / pivot[column],
        pivot[locationCount + 1] / pivot[column],
      ];
    }

    [equations[pivotIndex], equations[bestIndex]] = [
      pivot,
      equations[pivotIndex],
    ];
    for (let i = pivotIndex + 1; i < equations.length; i++) {
      const row = equations[i];
      if (Math.abs(row[column]) < EPSILON) continue;
      const factor = row[column] / pivot[column];
      row[column] = 0;
      for (let j = column + 1; j < row.length; j++) {
        row[j] -= factor * pivot[j];
      }
    }
    pivotIndex++;
  }
}

function roundNearInteger(value: number) {
  const integer = Math.round(value);
  return Math.abs(value - integer) < EPSILON ? integer : value;
}

function partTwo() {
  const names = getLocationNames(instructions);

  // Put X last so elimination leaves an equation for X alone.
  const columns = new Map([...names, "X"].map((name, index) => [name, index]));
  const point = solveLastLocation(
    buildEquations(instructions, columns),
    columns.size,
  );
  return point?.map(roundNearInteger).join(",") ?? "Unable to determine X";
}

time("Part 1", partOne);
time("Part 2", partTwo);
