import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import {
  __wbg_reset_state as startAnotherInstance,
  initSync,
  parse,
} from "lumeki/parser";

const module = new WebAssembly.Module(
  readFileSync(fileURLToPath(import.meta.resolve("lumeki/parser.wasm"))),
);

const mostBytesThatAreKept = 4 * 1024 * 1024;

export function memoryOfTheParser() {
  return initSync({ module }).memory;
}

memoryOfTheParser();

function numbersOrFailure(html: string) {
  try {
    return parse(html);
  } catch (cause) {
    startAnotherInstance();
    throw new Error("the parser of lumeki failed at this page", { cause });
  }
}

export function numbersOf(html: string) {
  const numbers = numbersOrFailure(html);
  if (memoryOfTheParser().buffer.byteLength > mostBytesThatAreKept)
    startAnotherInstance();
  return numbers;
}
