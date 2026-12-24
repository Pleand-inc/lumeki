import assert from "node:assert/strict";
import { test } from "node:test";

import { costsInOneProcess, medianOf } from "lumeki/test/costs-of-a-page";

const twoPages = [
  { page: "small", nodes: 20 },
  { page: "large", nodes: 11_000 },
] as const;

test("parsing: A page of 20 nodes and one of 11,000", async (context) => {
  const asked = twoPages.map(({ page }) => page);
  const runs = Array.from({ length: 5 }, () => ({
    ours: costsInOneProcess("lumeki", asked),
    theirs: costsInOneProcess("jsdom", asked),
  }));
  for (const [place, { page, nodes }] of twoPages.entries())
    await context.test(page, () => {
      for (const { ours, theirs } of runs)
        assert.deepEqual(
          [ours[place].nodes, theirs[place].nodes],
          [nodes, nodes],
        );
      for (const what of ["milliseconds", "bytes"] as const) {
        const ours = medianOf(runs.map((run) => run.ours[place].costs[what]));
        const theirs = medianOf(
          runs.map((run) => run.theirs[place].costs[what]),
        );
        context.diagnostic(
          `${page}, ${what}: ${String(ours)} beside ${String(theirs)} of jsdom`,
        );
        assert.ok(ours < theirs / 2);
      }
    });
});

test("parsing: Pages that are dropped", (context) => {
  const [dropped, held] = costsInOneProcess("lumeki", ["dropped", "held"]);
  assert.equal(dropped.nodes, 12_002);
  context.diagnostic(
    `${String(dropped.costs.bytes)} stay, and a page takes ${String(held.costs.bytes)}`,
  );
  assert.ok(dropped.costs.bytes < 2 * held.costs.bytes);
});
