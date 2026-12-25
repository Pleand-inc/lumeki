import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";

import {
  type Asked,
  costsInOneProcess,
  fiveRunsBesideJsdom,
  type MeasuredPage,
  withoutMachineCode,
} from "lumeki/test/costs-of-a-page";

function report(context: TestContext, { page, medians }: MeasuredPage) {
  for (const [what, { ours, theirs }] of Object.entries(medians))
    context.diagnostic(
      `${page}, ${what}: ${String(ours)} beside ${String(theirs)} of jsdom, ${(ours / theirs).toFixed(3)} of it`,
    );
}

function assertAnswersAsJsdom({ ours, theirs }: MeasuredPage) {
  const [first] = theirs;
  for (const { answer, body } of [...ours, ...theirs])
    assert.deepEqual([answer, body], [first.answer, first.body]);
}

const twoPages = [
  { page: "small", nodes: 20 },
  { page: "large", nodes: 11_000 },
] as const;

test("parsing: A page of 20 nodes and one of 11,000", async (context) => {
  const measured = fiveRunsBesideJsdom(twoPages.map(({ page }) => page));
  for (const [place, { page, nodes }] of twoPages.entries())
    await context.test(page, () => {
      report(context, measured[place]);
      assertAnswersAsJsdom(measured[place]);
      assert.equal(measured[place].ours[0].answer, nodes);
      const { milliseconds, bytes } = measured[place].medians;
      assert.ok(milliseconds.ours < milliseconds.theirs / 2);
      assert.ok(bytes.ours < bytes.theirs / 2);
    });
});

test("parsing: Pages that are dropped", (context) => {
  const [dropped, held] = costsInOneProcess("lumeki", ["dropped", "held"]);
  assert.equal(dropped.answer, 12_002);
  context.diagnostic(
    `${String(dropped.costs.bytesSinceTheStart)} stay, and a page takes ${String(held.costs.bytes)}`,
  );
  assert.ok(dropped.costs.bytesSinceTheStart < 2 * held.costs.bytes);
});

test("changing: A page of 11,000 nodes that nothing changes", (context) => {
  const [measured] = fiveRunsBesideJsdom(["large"]);
  report(context, measured);
  assertAnswersAsJsdom(measured);
  assert.equal(measured.ours[0].answer, 11_000);
  const { bytes } = measured.medians;
  assert.ok(bytes.ours < bytes.theirs / 10);
});

test("changing: A load of changes beside jsdom", (context) => {
  const [measured] = fiveRunsBesideJsdom(["withALoadOfChanges"]);
  report(context, measured);
  assertAnswersAsJsdom(measured);
  const { milliseconds, bytes } = measured.medians;
  assert.ok(milliseconds.ours < milliseconds.theirs);
  assert.ok(bytes.ours < bytes.theirs / 2);
});

test("changing: A page of 11,000 nodes after one change", (context) => {
  const [measured] = fiveRunsBesideJsdom(["changedOnce"]);
  report(context, measured);
  assertAnswersAsJsdom(measured);
  assert.equal(measured.ours[0].answer, 11_001);
  const { milliseconds, bytes } = measured.medians;
  assert.ok(milliseconds.ours < milliseconds.theirs / 2);
  assert.ok(bytes.ours < bytes.theirs / 2);
});

test("changing: Changes and reads in turn", (context) => {
  const [measured] = fiveRunsBesideJsdom(["changedAndReadInTurn"]);
  report(context, measured);
  assertAnswersAsJsdom(measured);
  const { milliseconds, bytes } = measured.medians;
  assert.ok(milliseconds.ours < milliseconds.theirs * 2);
  assert.ok(bytes.ours < bytes.theirs / 2);
});

test("changing: A node that is made and put nowhere", (context) => {
  const [measured] = fiveRunsBesideJsdom(["withANodePutNowhere"]);
  report(context, measured);
  assertAnswersAsJsdom(measured);
  assert.equal(measured.ours[0].answer, 11_000);
  const { milliseconds, bytes } = measured.medians;
  assert.ok(milliseconds.ours < milliseconds.theirs / 2);
  assert.ok(bytes.ours < bytes.theirs / 2);
});

test("changing: One set of 1,000 nodes", (context) => {
  const [measured] = fiveRunsBesideJsdom(["withOneSetOfTheBody"]);
  report(context, measured);
  assertAnswersAsJsdom(measured);
  const { milliseconds, bytes } = measured.medians;
  assert.ok(milliseconds.ours < milliseconds.theirs / 2);
  assert.ok(bytes.ours < bytes.theirs / 4);
});

test("changing: One set of 11,000 nodes", (context) => {
  const [measured] = fiveRunsBesideJsdom(["withOneSetOf11000Nodes"]);
  report(context, measured);
  assertAnswersAsJsdom(measured);
  const { milliseconds, bytes } = measured.medians;
  assert.ok(milliseconds.ours < milliseconds.theirs / 2);
  assert.ok(bytes.ours < bytes.theirs / 4);
});

test("changing: A set as the first change of a page of 11,000 nodes", (context) => {
  const [measured] = fiveRunsBesideJsdom(["largeWithASetAsItsFirstChange"]);
  report(context, measured);
  assertAnswersAsJsdom(measured);
  assert.equal(measured.ours[0].answer, 11_028);
  const { milliseconds, bytes } = measured.medians;
  assert.ok(milliseconds.ours < milliseconds.theirs / 2);
  assert.ok(bytes.ours < bytes.theirs / 2);
});

test("changing: Sets in turn", (context) => {
  const [measured] = fiveRunsBesideJsdom(["withSetsInTurn"]);
  report(context, measured);
  assertAnswersAsJsdom(measured);
  assert.deepEqual(
    measured.ours[0].answer,
    Array.from({ length: 300 }, (_, turn) => `Item ${String(turn)}`),
  );
  const { milliseconds, bytes } = measured.medians;
  assert.ok(milliseconds.ours < milliseconds.theirs);
  assert.ok(bytes.ours < bytes.theirs / 10);
});

test("changing: One node held of each set", (context) => {
  const [{ answer, costs }] = costsInOneProcess("lumeki", [
    "withOneNodeHeldOfEachSet",
  ]);
  assert.ok(Array.isArray(answer));
  assert.equal(answer.length, 20);
  context.diagnostic(`${String(costs.bytes)} bytes are held`);
  assert.ok(costs.bytes < 1_000_000);
});

test("changing: Sets on a page of 11,000 nodes", (context) => {
  const [measured] = fiveRunsBesideJsdom(["largeWithSetsOfOneItem"]);
  report(context, measured);
  assertAnswersAsJsdom(measured);
  const { milliseconds } = measured.medians;
  assert.ok(milliseconds.ours < milliseconds.theirs);
});

test("changing: A set as the first change of a small page", (context) => {
  const [measured] = fiveRunsBesideJsdom(["withASetAsItsFirstChange"]);
  report(context, measured);
  assertAnswersAsJsdom(measured);
  const { milliseconds } = measured.medians;
  assert.ok(milliseconds.ours < milliseconds.theirs);
});

function answerThatLeavesLittle(context: TestContext, page: Asked) {
  const [{ answer, costs }] = costsInOneProcess(
    "lumeki",
    [page],
    withoutMachineCode,
  );
  context.diagnostic(`${String(costs.bytes)} bytes stay`);
  assert.ok(costs.bytes < 100_000);
  return answer;
}

test("changing: Elements that are put in and taken out", (context) => {
  assert.equal(
    answerThatLeavesLittle(context, "withElementsPutInAndTakenOut"),
    "taken out",
  );
});

test("changing: Forms whose fields have names of their own", (context) => {
  assert.equal(
    answerThatLeavesLittle(context, "withFormsPutInAndTakenOut"),
    2000,
  );
});
