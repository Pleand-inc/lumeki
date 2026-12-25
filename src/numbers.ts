import type { LinkedNode } from "lumeki/src/linked-node";

declare const nameOfTheNumber: unique symbol;

export interface NumberNamed<Name extends string> {
  readonly [nameOfTheNumber]: Name;
}

export type Row = NumberNamed<"row"> | LinkedNode;

export type PlaceOfAText = NumberNamed<"place of a text">;

export type PlaceAmongSiblings = NumberNamed<"place among siblings">;

function isNamed<Name extends string>(
  value: unknown,
): value is NumberNamed<Name> {
  return typeof value === "number";
}

export function named<Name extends string>(name: Name, value: unknown) {
  if (!isNamed<Name>(value))
    throw new TypeError(`not the number of a ${name}: ${String(value)}`);
  return value;
}

export function numberIn(value: NumberNamed<string> | Row) {
  if (typeof value !== "number") throw new TypeError("not a number");
  return value;
}
