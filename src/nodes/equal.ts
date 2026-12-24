import { numberIn, type Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";

export interface Spot {
  page: Page;
  row: Row;
}

export interface Pair {
  one: Spot;
  other: Spot;
}

function attributesByName({ page, row }: Spot) {
  return new Map(
    page.attributesOf(row).map(({ name, value }) => [name, value]),
  );
}

function haveTheSameAttributes({ one, other }: Pair) {
  const attributes = attributesByName(one);
  const others = attributesByName(other);
  return (
    attributes.size === others.size &&
    [...attributes].every(([name, value]) => others.get(name) === value)
  );
}

const wordsByKind = {
  nothing: () => [],
  document: () => [],
  fragment: () => [],
  text: ({ page, row }) => [page.characterDataOf(row)],
  comment: ({ page, row }) => [page.characterDataOf(row)],
  doctype: ({ page, row }) => [
    page.nameOf(row),
    page.publicIdOf(row),
    page.systemIdOf(row),
  ],
  html: ({ page, row }) => [page.nameOf(row)],
  svg: ({ page, row }) => [page.nameOf(row)],
  mathml: ({ page, row }) => [page.nameOf(row)],
} satisfies Record<ReturnType<Page["kindOf"]>, (spot: Spot) => string[]>;

function sayTheSame({ one, other }: Pair) {
  const kind = one.page.kindOf(one.row);
  if (kind !== other.page.kindOf(other.row)) return false;
  const words = wordsByKind[kind](one);
  const others = wordsByKind[kind](other);
  return (
    words.every((word, place) => word === others[place]) &&
    (!one.page.isElement(one.row) || haveTheSameAttributes({ one, other }))
  );
}

function distanceToTheParent({ page, row }: Spot) {
  const parent = page.parentOf(row);
  return parent === undefined ? 0 : numberIn(row) - numberIn(parent);
}

function spotsFrom({ page, row }: Spot) {
  return [row, ...page.rowsInside(row, () => true)].map((inner) => ({
    page,
    row: inner,
  }));
}

function pairsFrom({ one, other }: Pair) {
  const spots = spotsFrom(one);
  const others = spotsFrom(other);
  return spots.length === others.length
    ? spots.map((spot, place) => ({ one: spot, other: others[place] }))
    : undefined;
}

function contentsOfTemplates({ one, other }: Pair) {
  const content = one.page.contentOf(one.row);
  const otherContent = other.page.contentOf(other.row);
  return content === undefined || otherContent === undefined
    ? []
    : [
        {
          one: { page: one.page, row: content },
          other: { page: other.page, row: otherContent },
        },
      ];
}

export function areEqual(first: Pair) {
  const trees = [first];
  for (const tree of trees) {
    const pairs = pairsFrom(tree);
    const holds = pairs?.every(
      (pair, place) =>
        sayTheSame(pair) &&
        (place === 0 ||
          distanceToTheParent(pair.one) === distanceToTheParent(pair.other)),
    );
    if (pairs === undefined || holds !== true) return false;
    trees.push(...pairs.flatMap(contentsOfTemplates));
  }
  return true;
}
