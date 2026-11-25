// main.ts — Fortune Cookie for the Liquidated Trader
//
// A small deterministic program for the make.fun bounty
// "u-clever-harbor-75-fortune-cookie-for-the-liquidated-38fd239c".
//
// It writes exactly one fortune-cookie line to <output-dir>/entry.txt.
// The graded run happens in a sandbox with no network and a read-only
// repository: this program reads nothing from disk, calls no clock and
// no random source, so its output is identical on every run.
//
// The fortune (15 words, 90 characters, one line):
//   "You will recover everything you lost — in wisdom, the one asset
//    no exchange can liquidate."
//
// Why this line: it keeps the fortune voice ("You will recover..."),
// names the loss outright ("everything you lost"), lands the joke on
// the loss with a warm turn (wisdom is the one asset that cannot be
// liquidated), and ends on a surprising last word instead of the
// obvious liquidation pun.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The single fortune this program writes. Fixed at build time: no
// input, no randomness, no wall clock, so the output is deterministic.
const FORTUNE =
  "You will recover everything you lost \u2014 in wisdom, the one asset no exchange can liquidate.";

// The competition gate: entry.txt must be UTF-8 text of 1 to 160
// characters, not only white space, and the brief caps a fortune at
// 20 words of plain text on a single line.
const MAX_CHARS = 160;
const MAX_WORDS = 20;

function countWords(text: string): number {
  // The em dash stands alone between spaces, so it is not a word:
  // count only tokens that hold a letter or a digit.
  return text
    .trim()
    .split(/\s+/)
    .filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

// Validate the fortune against the competition gate and the brief's
// word cap. Returns every violation found, so a failure names all of
// them at once instead of one at a time.
function validateFortune(fortune: string): string[] {
  const problems: string[] = [];
  if (fortune.length === 0 || fortune.length > MAX_CHARS) {
    problems.push(`fortune must be 1-${MAX_CHARS} characters, got ${fortune.length}`);
  }
  if (fortune.trim().length === 0) {
    problems.push("fortune must not be only white space");
  }
  if (fortune.includes("\n") || fortune.includes("\r")) {
    problems.push("fortune must be a single line");
  }
  const words = countWords(fortune);
  if (words > MAX_WORDS) {
    problems.push(`fortune must be at most ${MAX_WORDS} words, got ${words}`);
  }
  return problems;
}

function resolveOutputDir(): string {
  // The grader sets MAKEFUN_OUTPUT_DIR=/output. Default to ./out so a
  // local run never writes into the repository.
  return process.env.MAKEFUN_OUTPUT_DIR ?? join(process.cwd(), "out");
}

function main(): void {
  const fortune = FORTUNE;

  // Self-check before writing: refuse to emit anything that would
  // fail the gate, instead of shipping a bad artifact silently.
  const problems = validateFortune(fortune);
  if (problems.length > 0) {
    throw new Error(problems.join("; "));
  }

  // --check validates the fortune and exits without writing, so the
  // line can be linted in CI without touching the output directory.
  if (process.argv.includes("--check")) {
    console.log(`ok: ${fortune.length} chars, ${countWords(fortune)} words, 1 line`);
    return;
  }

  const outDir = resolveOutputDir();
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, fortune + "\n", "utf8");
  console.log(`wrote ${target} (${fortune.length} chars, ${countWords(fortune)} words)`);
}

main();
