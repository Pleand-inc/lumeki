import assert from "node:assert/strict";

import { parse } from "lumeki";

function elementOf(html: string) {
  const element = parse(html).body?.firstElementChild;
  assert.ok(element);
  return element;
}

const written = '<p class="a" id="b">c<b>d</b></p>';

export function pairsOfElements() {
  return [
    {
      what: "attributes in another order",
      other: '<p id="b" class="a">c<b>d</b></p>',
      areEqual: true,
    },
    {
      what: "one attribute",
      other: '<p class="a" id="x">c<b>d</b></p>',
      areEqual: false,
    },
    {
      what: "a text inside a child",
      other: '<p class="a" id="b">c<b>x</b></p>',
      areEqual: false,
    },
    {
      what: "the number of the children",
      other: '<p class="a" id="b">c<b>d</b><i></i></p>',
      areEqual: false,
    },
  ].map((pair) => ({
    ...pair,
    one: elementOf(written),
    other: elementOf(pair.other),
  }));
}
