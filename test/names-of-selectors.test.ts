import assert from "node:assert/strict";
import { test } from "node:test";

import { parse } from "lumeki";
import {
  attributesWithANamespace,
  functionsOfPseudoElements,
  functionsThatAreNotHeld,
  pseudoElements,
  pseudoElementsOfOneColon,
  statesThatAreNotHeld,
} from "lumeki/src/selectors/names";
import { readTwice } from "lumeki/test/beside-jsdom";

const partsThatAreNotHeld = [
  {
    parts: Array.from(statesThatAreNotHeld, (name) => `:${name}` as const),
    count: 42,
    end: "",
  },
  {
    parts: Array.from(pseudoElementsOfOneColon, (name) => `:${name}` as const),
    count: 4,
    end: "",
  },
  {
    parts: Array.from(pseudoElements, (name) => `::${name}` as const),
    count: 21,
    end: "",
  },
  {
    parts: Array.from(functionsThatAreNotHeld, (name) => `:${name}` as const),
    count: 6,
    end: "()",
  },
  {
    parts: Array.from(
      functionsOfPseudoElements,
      (name) => `::${name}` as const,
    ),
    count: 10,
    end: "()",
  },
];

test("each selector of a browser that is not held is named in the error", () => {
  const document = parse("<p>a</p>");
  for (const { parts, count, end } of partsThatAreNotHeld) {
    assert.equal(parts.length, count);
    for (const part of parts)
      assert.throws(
        () => document.querySelector(end === "" ? part : `${part}(a)`),
        {
          name: "NotHeldError",
          message: `lumeki does not hold the selector ${part}${end}`,
        },
      );
  }
});

test("an attribute with a namespace is not found by its written name", () => {
  assert.equal(attributesWithANamespace.size, 11);
  for (const name of attributesWithANamespace) {
    const { ours, theirs } = readTwice(`<svg><a ${name}="b"></a></svg>`);
    const selector = `[${name.replace(":", "\\:")}]` as const;
    assert.equal(theirs.querySelector(selector), null, name);
    assert.equal(ours.querySelector(selector), null, name);
    assert.equal(ours.querySelector("a")?.getAttribute(name), "b");
  }
});

test("an attribute with a namespace keeps it until a test takes the attribute away", () => {
  for (const name of attributesWithANamespace) {
    const { ours, theirs } = readTwice(`<svg><a ${name}="b"></a></svg>`);
    const selector = `[${name.replace(":", "\\:")}="c"]` as const;
    for (const document of [ours, theirs]) {
      const element = document.querySelector("a");
      element?.setAttribute(name, "c");
      assert.equal(document.querySelector(selector), null, name);
      element?.removeAttribute(name);
      element?.setAttribute(name, "c");
      assert.equal(document.querySelector(selector), element, name);
    }
  }
});
