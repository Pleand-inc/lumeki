import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";
import type { Asked, Test } from "lumeki/src/selectors/asked";

function previousElementOf(page: Page, row: Row) {
  let sibling = page.previousOf(row);
  while (sibling !== undefined && !page.isElement(sibling))
    sibling = page.previousOf(sibling);
  return sibling;
}

type Way = (page: Page, row: Row) => Row | undefined;

function holdsForTheNext(way: Way, left: Test) {
  return ((row, asked) => {
    const found = way(asked.page, row);
    return found !== undefined && left(found, asked);
  }) satisfies Test;
}

function holdsForOneOnTheWay(way: Way, left: Test) {
  return ((row, asked) => {
    for (
      let found = way(asked.page, row);
      found !== undefined;
      found = way(asked.page, found)
    )
      if (left(found, asked)) return true;
    return false;
  }) satisfies Test;
}

function parentElementOf(page: Page, row: Row) {
  const parent = page.parentOf(row);
  return parent !== undefined && page.isElement(parent) ? parent : undefined;
}

const holdsBefore = {
  " ": (left) => holdsForOneOnTheWay(parentElementOf, left),
  ">": (left) => holdsForTheNext(parentElementOf, left),
  "+": (left) => holdsForTheNext(previousElementOf, left),
  "~": (left) => holdsForOneOnTheWay(previousElementOf, left),
} satisfies Record<string, (left: Test) => Test>;

export type Combinator = keyof typeof holdsBefore;

export const writtenCombinators = [
  ">",
  "+",
  "~",
] as const satisfies readonly Combinator[];

export function everyOf(tests: readonly Test[]) {
  return ((row, asked) =>
    tests.every((holds) => holds(row, asked))) satisfies Test;
}

export function oneOf(tests: readonly Test[]) {
  return ((row, asked) =>
    tests.some((holds) => holds(row, asked))) satisfies Test;
}

export function joined(left: Test, combinator: Combinator, right: Test) {
  return everyOf([right, holdsBefore[combinator](left)]);
}

export const isTheAnchor = ((row, { anchor }) => row === anchor) satisfies Test;

function* siblingsAfter(page: Page, row: Row) {
  for (
    let sibling = page.nextOf(row);
    sibling !== undefined;
    sibling = page.nextOf(sibling)
  )
    yield sibling;
}

function holdsInside(row: Row, holds: Test, asked: Asked) {
  const { page } = asked;
  return (
    page.firstRowInside(
      row,
      (inner) => page.isElement(inner) && holds(inner, asked),
    ) !== undefined
  );
}

export function hasOne(combinator: Combinator, holds: Test) {
  const isBeside = combinator === "+" || combinator === "~";
  return ((row, { page, scope }) => {
    const asked = { page, scope, anchor: row } satisfies Asked;
    if (!isBeside) return holdsInside(row, holds, asked);
    for (const sibling of siblingsAfter(page, row))
      if (
        (page.isElement(sibling) && holds(sibling, asked)) ||
        holdsInside(sibling, holds, asked)
      )
        return true;
    return false;
  }) satisfies Test;
}
