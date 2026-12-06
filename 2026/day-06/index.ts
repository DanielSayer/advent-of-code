import { readInput, lines, time } from "../utils";

const INPUT = lines(await readInput(import.meta.dir));

function extractNeighbours() {
  const neighbours: Record<string, Set<string>> = {};

  for (const line of INPUT) {
    const [node, connections] = line.split("-");
    if (!connections) continue;

    for (const connection of connections.split(",")) {
      const neighbour = connection.trim();
      (neighbours[node] ??= new Set()).add(neighbour);
      (neighbours[neighbour] ??= new Set()).add(node);
    }
  }

  return neighbours;
}

function findCorners(neighbours: Record<string, Set<string>>) {
  return Object.entries(neighbours)
    .filter(([_, n]) => n.size === 2)
    .map(([k, _]) => k);
}

function bfs(start: string, neighbours: Record<string, Set<string>>) {
  const distances = new Map([[start, 0]]);
  const queue = [start];

  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    const nextDistance = distances.get(node)! + 1;

    for (const neighbour of neighbours[node]) {
      if (distances.has(neighbour)) continue;

      distances.set(neighbour, nextDistance);
      queue.push(neighbour);
    }
  }

  return distances;
}

function partOne() {
  const neighbours = extractNeighbours();
  const distanceMaps = findCorners(neighbours).map((corner) =>
    bfs(corner, neighbours),
  );

  const [first, ...rest] = distanceMaps;

  for (const [light, distance] of first) {
    if (rest.every((distances) => distances.get(light) === distance)) {
      return light;
    }
  }
}

function partTwo() {
  const neighbours = extractNeighbours();
  const targetId = "2026";
  if (!neighbours[targetId]) return;

  const [corner, ...otherCorners] = findCorners(neighbours);
  const fromCorner = bfs(corner, neighbours);
  const sideLength = Math.min(...otherCorners.map((id) => fromCorner.get(id)!));
  const adjacentCorner = otherCorners.find(
    (id) => fromCorner.get(id) === sideLength,
  )!;
  const fromAdjacent = bfs(adjacentCorner, neighbours);

  function gridPosition(id: string) {
    const fromA = fromCorner.get(id)!;
    const fromB = fromAdjacent.get(id)!;
    // The corner distances are x + y and (sideLength - x) + y.
    const x = (fromA - fromB + sideLength) / 2;
    return { x, y: fromA - x };
  }

  const world1 = { x: 47, y: 30 };
  const world2 = { x: 29, y: 59 };
  const world3 = { x: 56, y: 35 };
  const p1 = gridPosition("1");
  const p2 = gridPosition("2");
  const p3 = gridPosition("3");
  const target = gridPosition(targetId);

  const ax = p2.x - p1.x;
  const ay = p2.y - p1.y;
  const bx = p3.x - p1.x;
  const by = p3.y - p1.y;
  const dx = target.x - p1.x;
  const dy = target.y - p1.y;

  // Solve for the target's displacement along the two anchor vectors.
  const determinant = ax * by - ay * bx;
  const aNumerator = dx * by - dy * bx;
  const bNumerator = ax * dy - ay * dx;
  const x = world1.x + (
    aNumerator * (world2.x - world1.x) + bNumerator * (world3.x - world1.x)
  ) / determinant;
  const y = world1.y + (
    aNumerator * (world2.y - world1.y) + bNumerator * (world3.y - world1.y)
  ) / determinant;

  return `${x},${y}`;
}

time("Part 1", partOne);
time("Part 2", partTwo);
