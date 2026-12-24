import type { Element } from "lumeki";
import {
  elementOf,
  formWithFieldsUnderNames,
  tagsOfEachKind,
} from "lumeki/test/holders";
import { pairsOfElements } from "lumeki/test/pairs-of-elements";
import { expect, test } from "vitest";

const isEqualForVitest = (one: Element, other: Element) => {
  try {
    expect(one).toEqual(other);
    return true;
  } catch {
    return false;
  }
};

for (const { what, one, other, areEqual } of pairsOfElements())
  test(what, () => {
    expect(isEqualForVitest(one, other)).toBe(areEqual);
  });

test("a form with fields under names", () => {
  expect(formWithFieldsUnderNames()).toEqual(formWithFieldsUnderNames());
});

test("an element of each tag", () => {
  expect(
    tagsOfEachKind().filter(
      (tag) => !isEqualForVitest(elementOf(tag), elementOf(tag)),
    ),
  ).toEqual([]);
});
