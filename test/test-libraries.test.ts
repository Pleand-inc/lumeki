import assert, { AssertionError } from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { test } from "node:test";

import { parse } from "lumeki";
import {
  elementOf,
  formWithFieldsUnderNames,
  tagsOfEachKind,
} from "lumeki/test/holders";
import { pairsOfElements } from "lumeki/test/pairs-of-elements";

const root = join(import.meta.dirname, "..");

const { stdout, stderr } = spawnSync(
  process.execPath,
  [
    join(root, "node_modules", "vitest", "vitest.mjs"),
    "run",
    "--no-color",
    "--reporter=verbose",
    "--config",
    "test/with-vitest/config.ts",
  ],
  { cwd: root, encoding: "utf8" },
);

function failureOf(name: string) {
  const head = ` FAIL  test/with-vitest/failures.ts > ${name}\n` as const;
  const start = stderr.indexOf(head);
  assert.notEqual(start, -1, `${stdout}${stderr}`);
  return stderr.slice(start + head.length).split("⎯⎯⎯⎯")[0];
}

function failureOfNode(value: unknown) {
  try {
    assert.equal(value, null);
  } catch (error) {
    assert.ok(error instanceof AssertionError);
    return error.message;
  }
  return assert.fail("the assertion passed");
}

test("reading: An assertion of Vitest that fails", () => {
  const failure = failureOf("an element");
  assert.match(failure, /^AssertionError: expected .* to be null/u);
  assert.match(failure, /<p\n {2}class="a"\n>\n {2}b\n<\/p>/u);
});

test("reading: Two elements that are alike", async (context) => {
  for (const { what, one, other, areEqual } of pairsOfElements())
    await context.test(what, () => {
      assert.match(stdout, new RegExp(`✓ .*equality.ts > ${what}`, "u"));
      if (areEqual) assert.deepEqual(one, other);
      else assert.notDeepEqual(one, other);
    });
});

test("reading: An assertion of Node.js that fails", () => {
  const paragraph = parse('<p class="a">b</p>').querySelector("p");
  const message = failureOfNode(paragraph);
  assert.ok(message.includes('<p class="a">b</p>'), message);
});

test("an element of each tag is printed and compared without an error of lumeki", () => {
  assert.match(
    failureOf("an element of each tag"),
    /^AssertionError: expected \[.* to be null/u,
  );
  assert.match(stdout, /✓ .*equality.ts > an element of each tag/u);
  assert.doesNotMatch(stderr, /NotHeldError|PrettyFormatPluginError/u);

  const elements = tagsOfEachKind().map((tag) => elementOf(tag));
  assert.match(failureOfNode(elements), /strictly equal/u);
  assert.deepEqual(
    elements,
    tagsOfEachKind().map((tag) => elementOf(tag)),
  );
});

test("a form with fields under names is printed and compared without an error of lumeki", () => {
  assert.match(
    failureOf("a form with fields under names"),
    /^AssertionError: expected \[.* to be null/u,
  );
  assert.match(stdout, /✓ .*equality.ts > a form with fields under names/u);
  assert.match(failureOfNode(formWithFieldsUnderNames()), /strictly equal/u);
  assert.deepEqual(formWithFieldsUnderNames(), formWithFieldsUnderNames());
});

test("reading: A failure on a document, a text and a list", () => {
  for (const name of ["a document", "a text", "a list"])
    assert.match(failureOf(name), /^AssertionError: expected .* to be null/u);

  const document = parse('<p class="a">b</p>');
  for (const value of [
    document,
    document.querySelector("p")?.firstChild,
    document.querySelectorAll("p"),
  ])
    assert.match(failureOfNode(value), /strictly equal/u);
});
