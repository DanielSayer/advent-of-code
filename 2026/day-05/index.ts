import { readInput, lines, time } from "../utils";

const INPUT = await readInput(import.meta.dir);
const values = [...INPUT.matchAll(/\[([^\]]*)\]/g)].map((m) => m[1]);

function doOperation(op: string, value: string) {
  if (op === "bksp") {
    return value.length > 1 ? value.slice(0, -1) : "0";
  }

  if (op === "oct") {
    return parseInt(value).toString(8);
  }

  if (op.startsWith("*")) {
    const multiplier = parseInt(op.slice(1));

    return (parseInt(value) * multiplier).toString();
  }

  if (op.startsWith("/")) {
    const divisor = parseInt(op.slice(1));
    return Math.floor(parseInt(value) / divisor).toString();
  }

  if (op.includes("->")) {
    const [from, to] = op.split("->");
    return value.replaceAll(from, to);
  }

  return value === "0" ? op : value + op;
}

function doOperationCapped(op: string, value: string) {
  const result = parseInt(doOperation(op, value)).toString();

  return result.length > 4 ? value : result;
}

function partOne() {
  const outputValues = new Set<string>(["0"]);

  for (const operation1 of values) {
    for (const operation2 of values) {
      for (const operation3 of values) {
        const result1 = doOperation(operation1, "0");
        const result2 = doOperation(operation2, result1);
        const result3 = doOperation(operation3, result2);

        outputValues.add(result1);
        outputValues.add(result2);
        outputValues.add(result3);
      }
    }
  }

  return outputValues.keys().reduce((sum, v) => sum + parseInt(v), 0);
}

function partTwo() {
  const seen = new Set<string>(["0"]);
  const queue = ["0"];

  while (queue.length > 0) {
    const current = queue.shift()!;

    for (const operation of values) {
      const next = doOperationCapped(operation, current);

      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }

  return seen.keys().reduce((sum, v) => sum + parseInt(v), 0);
}

time("Part 1", partOne);
time("Part 2", partTwo);
