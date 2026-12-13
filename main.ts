// SPDX-License-Identifier: MIT
// One-line Yelp review by a game character rating its player.
// Writes the line to /output/entry.txt and verifies it against the gate.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const LINE =
  "★☆☆☆☆ He rage-quit during my heroic speech, reloaded, and made me give it again to the same goblin. One star. The goblin has heard it four times and rates him higher.";

// The gate counts characters, so count Unicode code points, not UTF-16
// code units: spreading a string iterates code points, which stays correct
// even if a future edit swaps a star glyph for an astral-plane character.
const codePoints = [...LINE].length;
if (codePoints < 1 || codePoints > 199) {
  throw new Error(`gate: ${codePoints} code points, need 1..199`);
}
if (LINE.trim() === "") {
  throw new Error("gate: line is only whitespace");
}

const bytes = Buffer.from(LINE, "utf8");
// Reject anything that does not survive a UTF-8 round trip unchanged
// (e.g. a lone surrogate would be silently replaced by U+FFFD on write).
if (bytes.toString("utf8") !== LINE) {
  throw new Error("gate: line is not cleanly UTF-8 encodable");
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", bytes);

// Byte-exact read-back: compare raw buffers, not decoded strings, so a
// truncated or re-encoded write fails loudly instead of passing quietly.
const back = readFileSync("/output/entry.txt");
if (!back.equals(bytes)) {
  throw new Error(
    `read-back mismatch: wrote ${bytes.length} bytes, read ${back.length}`,
  );
}
console.log(`wrote ${codePoints} code points (${bytes.length} bytes)`);
