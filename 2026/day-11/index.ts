import { readInput, lines, time } from "../utils";

const INPUT = lines(await readInput(import.meta.dir));

const ITEM_NUMBER = 2026;

type Instruction = {
  operation: "add" | "subtractFrom";
  value: number;
  condition?: { comparison: "<" | ">"; threshold: number };
};

function parseInstruction(line: string): Instruction {
  const [, addValue, subtractFromValue, comparison, threshold] = line.match(
    /^acc = (?:acc \+ (-?\d+)|(-?\d+) - acc)(?: if acc ([<>]) (-?\d+))?$/,
  )!;

  const instruction: Instruction =
    addValue !== undefined
      ? { operation: "add", value: Number(addValue) }
      : { operation: "subtractFrom", value: Number(subtractFromValue) };

  if (comparison !== undefined) {
    instruction.condition = {
      comparison: comparison as "<" | ">",
      threshold: Number(threshold),
    };
  }

  return instruction;
}

function shouldRun(instruction: Instruction, accumulator: number) {
  if (!instruction.condition) return true;

  const { comparison, threshold } = instruction.condition;

  if (comparison === "<") {
    return accumulator < threshold;
  }

  return accumulator > threshold;
}

function runProgram(program: Instruction[], startValue: number) {
  let accumulator = startValue;

  for (const instruction of program) {
    if (!shouldRun(instruction, accumulator)) continue;

    if (instruction.operation === "add") {
      accumulator = accumulator + instruction.value;
    } else {
      accumulator = instruction.value - accumulator;
    }
  }

  return accumulator;
}

type Range = { low: number; high: number; count: number };

function splitByCondition(instruction: Instruction, range: Range) {
  if (!instruction.condition) {
    return { runs: range, skips: null };
  }

  const { comparison, threshold } = instruction.condition;

  const runs =
    comparison === "<"
      ? { ...range, high: Math.min(range.high, threshold - 1) }
      : { ...range, low: Math.max(range.low, threshold + 1) };

  const skips =
    comparison === "<"
      ? { ...range, low: Math.max(range.low, threshold) }
      : { ...range, high: Math.min(range.high, threshold) };

  const isEmpty = (part: Range) => part.low > part.high;

  return {
    runs: isEmpty(runs) ? null : runs,
    skips: isEmpty(skips) ? null : skips,
  };
}

function applyToRange(instruction: Instruction, range: Range): Range {
  if (instruction.operation === "add") {
    return {
      low: range.low + instruction.value,
      high: range.high + instruction.value,
      count: range.count,
    };
  }

  return {
    low: instruction.value - range.high,
    high: instruction.value - range.low,
    count: range.count,
  };
}

function mergeOverlapping(ranges: Range[]) {
  const changes: { value: number; countChange: number }[] = [];

  for (const range of ranges) {
    changes.push({ value: range.low, countChange: range.count });
    changes.push({ value: range.high + 1, countChange: -range.count });
  }

  changes.sort((first, second) => first.value - second.value);

  const merged: Range[] = [];
  let currentCount = 0;

  for (let index = 0; index < changes.length - 1; index++) {
    currentCount += changes[index].countChange;

    const low = changes[index].value;
    const nextValue = changes[index + 1].value;

    if (low === nextValue || currentCount === 0) continue;

    const high = nextValue - 1;

    const previous = merged[merged.length - 1];

    if (previous && previous.count === currentCount && previous.high === low - 1) {
      previous.high = high;
    } else {
      merged.push({ low, high, count: currentCount });
    }
  }

  return merged;
}

function runProgramOnRanges(program: Instruction[]) {
  let ranges: Range[] = [{ low: -Infinity, high: Infinity, count: 1 }];

  for (const instruction of program) {
    const nextRanges: Range[] = [];

    for (const range of ranges) {
      const { runs, skips } = splitByCondition(instruction, range);

      if (runs) nextRanges.push(applyToRange(instruction, runs));
      if (skips) nextRanges.push(skips);
    }

    ranges = mergeOverlapping(nextRanges);
  }

  return ranges;
}

const PROGRAM = INPUT.map(parseInstruction);

function partOne() {
  return runProgram(PROGRAM, ITEM_NUMBER);
}

function partTwo() {
  const finalRanges = runProgramOnRanges(PROGRAM);

  const rangeWithItem = finalRanges.find(
    (range) => range.low <= ITEM_NUMBER && ITEM_NUMBER <= range.high,
  );

  return rangeWithItem?.count ?? 0;
}

time("Part 1", partOne);
time("Part 2", partTwo);
