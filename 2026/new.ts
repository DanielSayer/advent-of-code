// Usage: bun run new <day>
const day = Number(Bun.argv[2]);
if (!Number.isInteger(day) || day < 1 || day > 25) {
  console.error("Usage: bun run new <day>");
  process.exit(1);
}

const dir = `${import.meta.dir}/day-${String(day).padStart(2, "0")}`;
if (await Bun.file(`${dir}/index.ts`).exists()) {
  console.error(`${dir} already exists`);
  process.exit(1);
}

const template = `import { readInput, lines, time } from "../utils";

const INPUT = lines(await readInput(import.meta.dir));

function partOne() {
  return 0;
}

function partTwo() {
  return 0;
}

time("Part 1", partOne);
time("Part 2", partTwo);
`;

await Bun.write(`${dir}/index.ts`, template);
await Bun.write(`${dir}/example.txt`, "");
await Bun.write(`${dir}/input.txt`, "");
console.log(`Created ${dir}`);
