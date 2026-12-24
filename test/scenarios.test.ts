import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { test } from "node:test";

const root = join(import.meta.dirname, "..");

function textsOf(pattern: string) {
  return globSync(pattern, { cwd: root }).map((file) => ({
    file,
    text: readFileSync(join(root, file), "utf8"),
  }));
}

function namesIn(text: string, pattern: RegExp) {
  return Array.from(text.matchAll(pattern), ([, name]) => name);
}

test("each scenario of the specs has one test of its name", () => {
  const scenarios = new Set(
    [
      ...textsOf("specs/*/spec.md"),
      ...textsOf("units/open/*/specs/*/spec.md"),
    ].flatMap(({ file, text }) =>
      namesIn(text, /^#### Scenario: (.+)$/gmu).map(
        (name) => `${basename(dirname(file))}: ${name}` as const,
      ),
    ),
  );
  const tests = textsOf("test/*.test.ts").flatMap(({ text }) =>
    namesIn(text, /^test\("([a-z-]+: .+?)",/gmu),
  );
  assert.ok(scenarios.size > 0);
  assert.deepEqual(tests.toSorted(), Array.from(scenarios).toSorted());
});
