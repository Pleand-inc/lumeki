import type { Element } from "lumeki";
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
