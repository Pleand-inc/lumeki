import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, test } from "node:test";

import * as lumeki from "lumeki";
import { NotHeldError } from "lumeki";
import members from "lumeki/src/members-of-the-dom.json" with { type: "json" };
import {
  elementOf,
  everyMemberOf,
  holdersBesideTheElements,
} from "lumeki/test/holders";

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

const membersOfElements = new Set(
  Object.values(members.interfaceOfATag)
    .flatMap((tags) => Object.values(tags))
    .flatMap((name) => [...everyMemberOf(name)]),
);

const elementsWithAClassOfTheirOwn = Object.entries(
  members.interfaceOfATag.html,
)
  .filter(([, type]) => type in lumeki)
  .map(([tag, type]) => ({
    type,
    holder: elementOf({ kind: "html", tag }),
    all: everyMemberOf(type),
  }));

const kinds = [
  ...holdersBesideTheElements().map(({ type, holder }) => ({
    type,
    holder,
    all: everyMemberOf(type),
  })),
  ...elementsWithAClassOfTheirOwn,
  {
    type: "Element",
    holder: elementOf({ kind: "html", tag: "p" }),
    all: membersOfElements,
  },
];

const parametersOfAList = new Map([
  ["NodeList", "<Element>"],
  ["HTMLCollection", "<Element>"],
]);

function linesThatRead(areHeld: ReturnType<typeof isHeldBy>) {
  return kinds.flatMap(({ type, holder, all }) =>
    [...all]
      .filter((member) => isHeldBy(holder, member) === areHeld)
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
    'export const fields = parse("<input>").querySelectorAll<HTMLInputElement>("input");',
  ],
  "class-of-an-element.ts": [
    'import { HTMLInputElement, parse } from "lumeki";',
    'const field = parse("<input>").querySelector("input");',
    "export const asItIs = field?.value;",
    "export const narrowed = field instanceof HTMLInputElement ? field.value : undefined;",
  ],
  "fills-a-form.ts": [
    'import { FormData, HTMLButtonElement, HTMLFormElement, HTMLInputElement, HTMLOptionElement, HTMLSelectElement, HTMLTextAreaElement, parse } from "lumeki";',
    'const document = parse("<form><input><textarea></textarea><select><option>a</option></select><button></button></form>");',
    'const form = document.querySelector("form");',
    'const input = document.querySelector("input");',
    'const area = document.querySelector("textarea");',
    'const select = document.querySelector("select");',
    'const option = document.querySelector("option");',
    'const button = document.querySelector("button");',
    "if (!(form instanceof HTMLFormElement && input instanceof HTMLInputElement && area instanceof HTMLTextAreaElement)) throw new Error();",
    "if (!(select instanceof HTMLSelectElement && option instanceof HTMLOptionElement && button instanceof HTMLButtonElement)) throw new Error();",
    'input.value = "a";',
    'area.value = "a";',
    'select.value = "a";',
    "input.checked = true;",
    "option.selected = true;",
    "select.selectedIndex = 0;",
    'input.name = "a";',
    'export const request = new Request("http://lumeki.test/", { method: "POST", body: new FormData(form, button) });',
  ],
};

const lineThatSetsTheName =
  files["fills-a-form.ts"].indexOf('input.name = "a";') + 1;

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
  const reports = reportsOn("named-type.ts");
  assert.equal(reports.length, 2);
  assert.match(reports[0], /^\(2,.*Expected 0 type arguments, but got 1/u);
  assert.match(reports[1], /^\(3,.*Expected 0 type arguments, but got 1/u);
});

test("missing-parts: A test that asks for the class of an element", () => {
  const [report, ...others] = reportsOn("class-of-an-element.ts");
  assert.match(report, /^\(3,.*'value' does not exist on type/u);
  assert.deepEqual(others, []);
});

test("missing-parts: A test that fills a form and sends it", () => {
  const [report, ...others] = reportsOn("fills-a-form.ts");
  assert.ok(
    report.startsWith(`(${String(lineThatSetsTheName)},`) &&
      report.includes("Cannot assign to 'name'"),
    report,
  );
  assert.deepEqual(others, []);
});
