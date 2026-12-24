import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, test } from "node:test";

import { NotHeldError, parse } from "lumeki";
import members from "lumeki/src/members-of-the-dom.json" with { type: "json" };
import { everyMemberOf, holdersBesideTheElements } from "lumeki/test/holders";

const root = join(import.meta.dirname, "..");
const folder = mkdtempSync(join(root, ".types-"));

after(() => {
  rmSync(folder, { recursive: true });
});

function isHeldBy(holder: object, member: string) {
  try {
    return Reflect.get(holder, member) !== undefined;
  } catch (error) {
    assert.ok(error instanceof NotHeldError);
    return false;
  }
}

function elementsOfTwoKinds() {
  const document = parse("<p></p><template></template>");
  return ["p", "template"].flatMap((tag) => [
    ...document.querySelectorAll(tag),
  ]);
}

const membersOfElements = new Set(
  Object.values(members.interfaceOfATag)
    .flatMap((tags) => Object.values(tags))
    .flatMap((name) => [...everyMemberOf(name)]),
);

const kinds = [
  ...holdersBesideTheElements().map(({ type, holder }) => ({
    type,
    holders: [holder],
    all: everyMemberOf(type),
  })),
  { type: "Element", holders: elementsOfTwoKinds(), all: membersOfElements },
];

const parametersOfAList = new Map([
  ["NodeList", "<Element>"],
  ["HTMLCollection", "<Element>"],
]);

function linesThatRead(areHeld: ReturnType<typeof isHeldBy>) {
  return kinds.flatMap(({ type, holders, all }) =>
    [...all]
      .filter(
        (member) =>
          holders.some((holder) => isHeldBy(holder, member)) === areHeld,
      )
      .map(
        (member) =>
          `export const ${type}_${member} = ({} as ${type}${parametersOfAList.get(type) ?? ""}).${member};` as const,
      ),
  );
}

const imports = `import { parse, type ${kinds.map(({ type }) => type).join(", type ")} } from "lumeki";`;

const files = {
  "missing-member.ts": [
    imports,
    'export const text = parse("<p>").querySelector("p")?.innerText;',
  ],
  "held.ts": [imports, ...linesThatRead(true)],
  "not-held.ts": [imports, ...linesThatRead(false)],
  "named-type.ts": [
    imports,
    'export const field = parse("<input>").querySelector<HTMLInputElement>("input");',
  ],
};

for (const [name, lines] of Object.entries(files))
  writeFileSync(join(folder, name), lines.join("\n"));

writeFileSync(
  join(folder, "tsconfig.json"),
  JSON.stringify({
    extends: "../tsconfig.json",
    compilerOptions: { lib: ["esnext", "dom", "dom.iterable"] },
    include: Object.keys(files),
    exclude: [],
  }),
);

const { stdout } = spawnSync(
  process.execPath,
  [
    join(root, "node_modules", "tsrs", "bin", "tsrs"),
    "--pretty",
    "false",
    "-p",
    folder,
  ],
  { cwd: folder, encoding: "utf8" },
);

function reportsOn(file: keyof typeof files) {
  return stdout
    .split("\n")
    .filter((line) => line.startsWith(`${file}(`))
    .map((line) => line.slice(file.length));
}

test("missing-parts: A test that uses a missing member", () => {
  const [report, ...others] = reportsOn("missing-member.ts");
  assert.match(report, /'innerText' does not exist on type/u);
  assert.deepEqual(others, []);

  const missing = files["not-held.ts"].slice(1);
  const reports = reportsOn("not-held.ts");
  assert.ok(missing.length > 1000);
  assert.deepEqual(
    missing.filter(
      (_, place) =>
        !reports.some(
          (each) =>
            each.startsWith(`(${String(place + 2)},`) &&
            each.includes("does not exist on type"),
        ),
    ),
    [],
  );
});

test("missing-parts: A test that uses each member that is held", () => {
  assert.ok(files["held.ts"].length > 100);
  assert.deepEqual(reportsOn("held.ts"), []);
  assert.equal(
    stdout.split("\n").some((line) => line.startsWith("../src/")),
    false,
    stdout,
  );
});

test("missing-parts: A test that names a type for what it finds", () => {
  const [report, ...others] = reportsOn("named-type.ts");
  assert.match(report, /Expected 0 type arguments, but got 1/u);
  assert.deepEqual(others, []);
});
