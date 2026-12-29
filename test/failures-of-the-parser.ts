import assert from "node:assert/strict";

import { memoryOfTheParser } from "lumeki/src/parser";

const bytesOfAPage = 65_536;

const mostPages = 65_536;

export const textAtWhichAFullParserFails =
  `<p>${"a".repeat(4_000_000)}</p>` as const;

function pagesOfTheParser() {
  return memoryOfTheParser().buffer.byteLength / bytesOfAPage;
}

export function assertAFullParserFailsAndStartsAnew(read: () => unknown) {
  const pagesBefore = pagesOfTheParser();
  memoryOfTheParser().grow(mostPages - pagesBefore);
  assert.throws(read, {
    name: "Error",
    message: /the parser of lumeki failed/u,
  });
  assert.ok(pagesOfTheParser() <= pagesBefore);
}
