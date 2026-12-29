import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";
import type { Test } from "lumeki/src/selectors/asked";
import {
  attributesWhoseValueHasNoCase,
  attributesWithANamespace,
} from "lumeki/src/selectors/names";
import { lowerCased, whiteSpace, wordsOf } from "lumeki/src/words";

const comparisons = {
  "=": (value, wanted) => value === wanted,
  "~=": (value, wanted) => value.split(whiteSpace).includes(wanted),
  "|=": (value, wanted) => value === wanted || value.startsWith(`${wanted}-`),
  "^=": (value, wanted) => value.startsWith(wanted),
  "$=": (value, wanted) => value.endsWith(wanted),
  "*=": (value, wanted) => value.includes(wanted),
} satisfies Record<string, (value: string, wanted: string) => boolean>;

export type Operator = keyof typeof comparisons;

export const operators = [
  "=",
  "~=",
  "|=",
  "^=",
  "$=",
  "*=",
] as const satisfies readonly Operator[];

const operatorsThatFindNoEmptyText = new Set<Operator>([
  "~=",
  "^=",
  "$=",
  "*=",
]);

export interface WantedValue {
  operator: Operator;
  text: string;
  flag?: "i" | "s";
}

function valueOf(page: Page, row: Row, name: string) {
  if (page.kindOf(row) === "html")
    return page.attributeOf(row, lowerCased(name));
  return attributesWithANamespace.has(name) &&
    !page.isWithoutItsNamespace(row, name)
    ? undefined
    : page.attributeOf(row, name);
}

export function hasAttribute(name: string) {
  return ((row, { page }) =>
    valueOf(page, row, name) !== undefined) satisfies Test;
}

export function hasValue(name: string, { operator, text, flag }: WantedValue) {
  const compare = comparisons[operator];
  const lower = lowerCased(text);
  const hasNoCase = attributesWhoseValueHasNoCase.has(lowerCased(name));
  return ((row, { page }) => {
    if (text === "" && operatorsThatFindNoEmptyText.has(operator)) return false;
    const value = valueOf(page, row, name);
    if (value === undefined) return false;
    const comparesWithoutCase =
      flag === "i" ||
      (flag === undefined && hasNoCase && page.kindOf(row) === "html");
    return comparesWithoutCase
      ? compare(lowerCased(value), lower)
      : compare(value, text);
  }) satisfies Test;
}

export function hasId(id: string) {
  const lower = lowerCased(id);
  return ((row, { page }) => {
    const value = page.attributeOf(row, "id");
    if (value === undefined) return false;
    return page.isInQuirksMode ? lowerCased(value) === lower : value === id;
  }) satisfies Test;
}

export function hasClasses(names: readonly string[]) {
  const lower = names.map(lowerCased);
  return ((row, { page }) => {
    const value = page.attributeOf(row, "class");
    if (value === undefined) return false;
    const [held, wanted] = page.isInQuirksMode
      ? [wordsOf(lowerCased(value)), lower]
      : [wordsOf(value), names];
    return wanted.every((name) => held.includes(name));
  }) satisfies Test;
}
