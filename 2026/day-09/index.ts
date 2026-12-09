import { readInput, grid, time } from "../utils";

const INPUT = grid(await readInput(import.meta.dir));
const H = INPUT.length;
const W = INPUT[0].length;

const U = 1,
  R = 2,
  D = 4,
  L = 8;
const DIRS = [
  { bit: U, opp: D, dr: -1, dc: 0 },
  { bit: R, opp: L, dr: 0, dc: 1 },
  { bit: D, opp: U, dr: 1, dc: 0 },
  { bit: L, opp: R, dr: 0, dc: -1 },
];

const SHAPES: Record<string, { conn: number; cost: number }> = {
  "|": { conn: U | D, cost: 2 },
  "-": { conn: L | R, cost: 3 },
  F: { conn: D | R, cost: 5 },
  "7": { conn: D | L, cost: 7 },
  L: { conn: U | R, cost: 11 },
  J: { conn: U | L, cost: 13 },
};
const NAMES = Object.keys(SHAPES);
const TOTAL = INPUT.flat().filter((ch) => ch !== "#").length;

type Cell = string[] | null;

function closesSmallLoop(cand: Cell[][], r: number, c: number, shape: string) {
  const [a, b] = DIRS.filter((d) => SHAPES[shape].conn & d.bit);

  const walk = (out: (typeof DIRS)[0], back: (typeof DIRS)[0]) => {
    const tr = r + back.dr,
      tc = c + back.dc;
    let cr = r + out.dr,
      cc = c + out.dc,
      from = out.opp,
      len = 2;
    while (!(cr === tr && cc === tc)) {
      const opts = cand[cr]?.[cc];
      if (!opts || opts.length !== 1) return false;
      const conn = SHAPES[opts[0]].conn;
      if (!(conn & from)) return false;
      const next = DIRS.find((d) => d.bit === (conn & ~from))!;
      cr += next.dr;
      cc += next.dc;
      from = next.opp;
      len++;
    }
    return len < TOTAL;
  };

  return walk(a, b) || walk(b, a);
}

function solve(loopRule = false): Cell[][] {
  const cand: Cell[][] = INPUT.map((row) =>
    row.map((ch) => (ch === "#" ? null : ch === "." ? [...NAMES] : [ch])),
  );

  const isTrace = (r: number, c: number) =>
    r >= 0 && r < H && c >= 0 && c < W && cand[r][c] !== null;

  let changed = true;
  while (changed) {
    changed = false;
    for (let r = 0; r < H; r++) {
      for (let c = 0; c < W; c++) {
        const mine = cand[r][c];
        if (!mine) continue;

        for (const { bit, opp, dr, dc } of DIRS) {
          const nr = r + dr,
            nc = c + dc;

          let allowed: boolean[];
          if (!isTrace(nr, nc)) {
            allowed = [false];
          } else {
            const theirs = cand[nr][nc]!;
            const fromMe = new Set(mine.map((s) => !!(SHAPES[s].conn & bit)));
            const fromThem = new Set(
              theirs.map((s) => !!(SHAPES[s].conn & opp)),
            );
            allowed = [true, false].filter(
              (v) => fromMe.has(v) && fromThem.has(v),
            );
          }

          const kept = mine.filter((s) =>
            allowed.includes(!!(SHAPES[s].conn & bit)),
          );
          if (kept.length !== mine.length) {
            cand[r][c] = kept;
            changed = true;
            break;
          }
        }

        const now = cand[r][c]!;
        if (loopRule && now.length > 1) {
          const kept = now.filter((s) => !closesSmallLoop(cand, r, c, s));
          if (kept.length !== now.length) {
            cand[r][c] = kept;
            changed = true;
          }
        }
      }
    }
  }

  return cand;
}

function partOne() {
  const cand = solve();
  let total = 0;
  for (let r = 0; r < H; r++) {
    for (let c = 0; c < W; c++) {
      const opts = cand[r][c];
      if (opts?.length === 1)
        total += SHAPES[opts[0]].cost * (1 + r + 1000 * c);
    }
  }
  return total;
}

function partTwo() {
  const cand = solve(true);
  let total = 0;
  for (let r = 0; r < H; r++) {
    for (let c = 0; c < W; c++) {
      const opts = cand[r][c];
      if (!opts) continue;
      if (opts.length !== 1) throw new Error(`stuck at ${r},${c}`);
      total += SHAPES[opts[0]].cost * (1 + r + 1000 * c);
    }
  }
  return total;
}

time("Part 1", partOne);
time("Part 2", partTwo);
