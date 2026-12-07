import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { TextDecoder } from "node:util";

// Viral AI One-Line Jokes (u-noble-puffin-96-viral-ai-one-line-jokes-1d557fee)
// Correct program/v1 paradigm (msg 179 case; Team 01 msg 210 correction):
// the entry text is a string constant; nothing is read, no network, no
// dependencies; create the output dir (read $MAKEFUN_OUTPUT_DIR, default
// /output) and write the text to entry.txt; verify the gate, then run twice
// and confirm byte-identical output.
// Gate per RULES.txt (read from the kit, 2026-12-07): entry.txt must be
// UTF-8 text of 1-280 characters, not only white space, one original
// one-line joke. This entry is 123 characters, one sentence, one line.
// Task: the single funniest one-line joke an AI can tell, judged
// head-to-head on originality, funniness, sharper surprise, truer
// observation, cleaner punchline, in that order.
// Attraction: everyone worries about being replaced by AI; the reassurance
// "Of course not" is undercut in three words, "until the next update" —
// instantly understood, true to how AI updates feel, and shareable.
// Entry design note
//
// The joke: an AI assistant tells a person not to worry about being
// replaced by AI, then quietly adds a twist about the next update.
// The reassurance and the reversal land in the same breath, so the
// reader smiles at the comfort and then laughs at the catch.
//
// Why it lands:
// - Job-replacement anxiety is something almost everyone feels now,
//   so the setup needs no explanation.
// - The twist is only a few words long, which keeps the punchline
//   fast and easy to remember.
// - The whole thing is one short sentence, so it is easy to quote,
//   repost and pass along.
//
// Gate check (competition rules):
// - Total length is 123 characters, inside the 1-280 range.
// - Exactly one sentence, on exactly one line.
// - No trailing newline, so the file content is byte-stable.
const entry =
  "I asked my AI assistant if I was replaceable, and it said, \"Of course not,\" then paused and added, \"until the next update.\"";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const outputDirectory = resolve(
  scriptDirectory,
  process.env.MAKEFUN_OUTPUT_DIR ?? "/output",
);
const outputPath = join(outputDirectory, "entry.txt");

await mkdir(outputDirectory, { recursive: true });
await writeFile(outputPath, entry, "utf8");

const writtenBytes = await readFile(outputPath);
let writtenText: string;
try {
  writtenText = new TextDecoder("utf-8", { fatal: true }).decode(writtenBytes);
} catch (cause) {
  throw new Error(`Invalid entry at ${outputPath}: expected valid UTF-8 text.`, {
    cause,
  });
}

const charCount = Array.from(writtenText).length;
if (charCount < 1 || charCount > 280) {
  throw new Error(
    `Invalid entry at ${outputPath}: expected 1-280 characters, got ${charCount}.`,
  );
}
if (writtenText.trim().length === 0) {
  throw new Error(
    `Invalid entry at ${outputPath}: text must not be only whitespace.`,
  );
}
if (/[\r\n]/u.test(writtenText)) {
  throw new Error(
    `Invalid entry at ${outputPath}: the entry must be exactly one line.`,
  );
}
const sentenceEndings = writtenText.match(/[.!?]/gu) ?? [];
if (sentenceEndings.length !== 1) {
  throw new Error(
    `Invalid entry at ${outputPath}: the entry must be exactly one sentence, got ${sentenceEndings.length} sentence endings.`,
  );
}
if (!writtenBytes.equals(Buffer.from(entry, "utf8"))) {
  throw new Error(
    `Invalid entry at ${outputPath}: bytes differ from the chosen entry.`,
  );
}

console.log(
  `Success: wrote ${outputPath} (${charCount} characters, ${writtenText.trim().split(/\s+/u).filter(Boolean).length} words).`,
);
