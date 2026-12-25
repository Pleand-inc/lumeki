import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import {
  __wbg_reset_state as startAnotherInstance,
  initSync,
  parse,
  parse_inside as parseInside,
} from "lumeki/parser";
import type { KindOfAnElement } from "lumeki/src/nodes/members";

const module = new WebAssembly.Module(
  readFileSync(fileURLToPath(import.meta.resolve("lumeki/parser.wasm"))),
);

const mostBytesThatAreKept = 4 * 1024 * 1024;

export function memoryOfTheParser() {
  return initSync({ module }).memory;
}

memoryOfTheParser();

function numbersOrFailure(read: () => Uint32Array) {
  try {
    return read();
  } catch (cause) {
    startAnotherInstance();
    throw new Error("the parser of lumeki failed at this text", { cause });
  }
}

function numbersFrom(read: () => Uint32Array) {
  const numbers = numbersOrFailure(read);
  if (memoryOfTheParser().buffer.byteLength > mostBytesThatAreKept)
    startAnotherInstance();
  return numbers;
}

export function numbersOf(html: string) {
  return numbersFrom(() => parse(html));
}

export interface Place {
  kind: KindOfAnElement;
  name: string;
  isInQuirksMode: boolean;
  isInAForm: boolean;
}

function placeInWords({ kind, name, isInQuirksMode, isInAForm }: Place) {
  const quirks = isInQuirksMode ? "quirks" : "no-quirks";
  const form = isInAForm ? "form" : "no-form";
  return `${kind} ${name} ${quirks} ${form}` as const;
}

export function numbersInside(place: Place, html: string) {
  return numbersFrom(() => parseInside(placeInWords(place), html));
}
