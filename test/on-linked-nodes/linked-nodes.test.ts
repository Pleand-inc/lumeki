import assert from "node:assert/strict";
import { test } from "node:test";

import { parse } from "lumeki";
import { treeOf } from "lumeki/src/nodes/keys";
import { PageOfLinkedNodes } from "lumeki/src/page-of-linked-nodes";

test("the tests of this run read a page of linked nodes", () => {
  assert.ok(parse("<p>a</p>")[treeOf].page instanceof PageOfLinkedNodes);
});
