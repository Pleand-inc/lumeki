import {
  named,
  numberIn,
  type PlaceAmongSiblings,
  type Row,
} from "lumeki/src/numbers";
import type { Asked, Test } from "lumeki/src/selectors/asked";

export const formulaOfPlaces =
  /(?:(odd|even)|([+-]?\d*)n(?:[\t\n\f\r ]*([+-])[\t\n\f\r ]*(\d+))?|([+-]?\d+))(?![\w-]|[^\0-\x7f])/iuy;

function stepIn(written: string) {
  return Number.parseInt(/\d/u.test(written) ? written : `${written}1`, 10);
}

function stepAndFirstIn([, word, step, sign, offset, only]: RegExpExecArray) {
  if (word !== undefined)
    return { step: 2, first: word.toLowerCase() === "odd" ? 1 : 0 };
  if (only !== undefined) return { step: 0, first: Number.parseInt(only, 10) };
  return {
    step: stepIn(step),
    first: offset === undefined ? 0 : Number.parseInt(`${sign}${offset}`, 10),
  };
}

export type IsPlace = (place: PlaceAmongSiblings) => boolean;

export function placesOf(formula: RegExpExecArray) {
  const { step, first } = stepAndFirstIn(formula);
  return ((place) => {
    const distance = numberIn(place) - first;
    if (step === 0) return distance === 0;
    return distance % step === 0 && distance / step >= 0;
  }) satisfies IsPlace;
}

export const theFirstPlace = ((place) =>
  numberIn(place) === 1) satisfies IsPlace;

export interface Siblings {
  toward: "previousOf" | "nextOf";
  areCounted: (sibling: Row, row: Row, asked: Asked) => boolean;
}

export function everySibling() {
  return true;
}

export const siblingsOfOneType = ((sibling, row, { page }) =>
  page.kindOf(sibling) === page.kindOf(row) &&
  page.nameOf(sibling) === page.nameOf(row)) satisfies Siblings["areCounted"];

export function isAtAPlace(isPlace: IsPlace, siblings: Siblings) {
  const { toward, areCounted } = siblings;
  return ((row, asked) => {
    const { page } = asked;
    let place = 1;
    for (
      let sibling = page[toward](row);
      sibling !== undefined;
      sibling = page[toward](sibling)
    )
      if (page.isElement(sibling) && areCounted(sibling, row, asked))
        place += 1;
    return isPlace(named("place among siblings", place));
  }) satisfies Test;
}
