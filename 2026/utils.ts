/** Reads input.txt, or example.txt when run with `-e` / `--example`. */
export async function readInput(dir: string) {
  const useExample = Bun.argv.includes("-e") || Bun.argv.includes("--example");
  const file = useExample ? "example.txt" : "input.txt";
  console.log(`Using ${file}`);
  const raw = await Bun.file(`${dir}/${file}`).text();
  return raw.replace(/\r/g, "").trimEnd();
}

export const lines = (s: string) => s.split("\n");
export const blocks = (s: string) => s.split("\n\n");
export const grid = (s: string) => lines(s).map((l) => [...l]);
export const ints = (s: string) => (s.match(/-?\d+/g) ?? []).map(Number);

export function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

export function time<T>(id: string, fn: () => T) {
  const t0 = Bun.nanoseconds();
  const result = fn();
  const t1 = Bun.nanoseconds();
  console.log({
    id,
    result,
    timeMs: ((t1 - t0) / 1_000_000).toFixed(3),
  });
}
