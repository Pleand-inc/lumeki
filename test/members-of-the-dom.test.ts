import assert from "node:assert/strict";
import { test } from "node:test";

import { membersOfTheDom } from "lumeki/scripts/members-of-the-dom";
import members from "lumeki/src/members-of-the-dom.json" with { type: "json" };

test("the members of the DOM are the ones that the types of TypeScript name", () => {
  assert.deepEqual(members, membersOfTheDom());
});
