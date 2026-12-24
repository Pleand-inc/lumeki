import assert from "node:assert/strict";
import { test } from "node:test";

import { costsOfAPage, medianOf } from "lumeki/test/costs-of-a-page";

test("parsing: A page of 20 nodes and one of 11,000", async (context) => {
  for (const [page, nodes] of [
    ["small", 20],
    ["large", 11_000],
  ] as const)
    await context.test(page, () => {
      const runs = Array.from({ length: 5 }, () => ({
        ours: costsOfAPage("lumeki", page),
        theirs: costsOfAPage("jsdom", page),
      }));
      for (const { ours, theirs } of runs)
        assert.deepEqual([ours.nodes, theirs.nodes], [nodes, nodes]);
      for (const what of ["milliseconds", "bytes"] as const) {
        const ours = medianOf(runs.map((run) => run.ours.costs[what]));
        const theirs = medianOf(runs.map((run) => run.theirs.costs[what]));
        context.diagnostic(
          `${page}, ${what}: ${String(ours)} beside ${String(theirs)} of jsdom`,
        );
        assert.ok(ours < theirs / 2);
      }
    });
});

test("parsing: Pages that are dropped", (context) => {
  const held = costsOfAPage("lumeki", "held");
  const dropped = costsOfAPage("lumeki", "dropped");
  assert.equal(dropped.nodes, 12_002);
  context.diagnostic(
    `${String(dropped.costs.bytes)} stay, and a page takes ${String(held.costs.bytes)}`,
  );
  assert.ok(dropped.costs.bytes < 2 * held.costs.bytes);
});
