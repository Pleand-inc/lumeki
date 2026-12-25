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

const typesOfNodes =
  'import type { Comment, Document, DocumentFragment, DocumentType, Element, ParentNode, Text } from "lumeki";';

const kindsWithAText = ["Element", "DocumentFragment", "Text", "Comment"];

const fieldsOfAForm = [
  'import { HTMLButtonElement, HTMLFieldSetElement, HTMLFormElement, HTMLInputElement, HTMLOptGroupElement, HTMLOptionElement, HTMLSelectElement, HTMLTextAreaElement, parse } from "lumeki";',
  'const document = parse("<form><fieldset><input><textarea></textarea><select><optgroup><option>a</option></optgroup></select><button></button></fieldset></form>");',
  'const form = document.querySelector("form");',
  'const input = document.querySelector("input");',
  'const area = document.querySelector("textarea");',
  'const select = document.querySelector("select");',
  'const option = document.querySelector("option");',
  'const group = document.querySelector("optgroup");',
  'const button = document.querySelector("button");',
  'const set = document.querySelector("fieldset");',
  "if (!(form instanceof HTMLFormElement && input instanceof HTMLInputElement && area instanceof HTMLTextAreaElement)) throw new Error();",
  "if (!(select instanceof HTMLSelectElement && option instanceof HTMLOptionElement && group instanceof HTMLOptGroupElement)) throw new Error();",
  "if (!(button instanceof HTMLButtonElement && set instanceof HTMLFieldSetElement)) throw new Error();",
];

const aText = '"a"';

const membersThatAreSet = {
  form: { name: aText, method: aText, enctype: aText, noValidate: "true" },
  input: {
    value: aText,
    defaultValue: aText,
    name: aText,
    type: aText,
    checked: "true",
    defaultChecked: "true",
    disabled: "true",
    required: "true",
    readOnly: "true",
    multiple: "true",
  },
  area: {
    value: aText,
    defaultValue: aText,
    name: aText,
    disabled: "true",
    required: "true",
    readOnly: "true",
    rows: "3",
  },
  select: {
    value: aText,
    name: aText,
    selectedIndex: "0",
    disabled: "true",
    required: "true",
    multiple: "true",
    size: "3",
  },
  option: {
    value: aText,
    text: aText,
    selected: "true",
    defaultSelected: "true",
    disabled: "true",
  },
  group: { disabled: "true" },
  button: { value: aText, name: aText, type: aText, disabled: "true" },
  set: { name: aText, disabled: "true" },
};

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
    'export const form = parse("<form>").body.closest<HTMLFormElement>("form");',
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
    "input.form = null;",
    'export const request = new Request("http://lumeki.test/", { method: "POST", body: new FormData(form, button) });',
  ],
  "sets-each-member.ts": [
    ...fieldsOfAForm,
    ...Object.entries(membersThatAreSet).flatMap(([element, values]) =>
      Object.entries(values).map(
        ([member, value]) => `${element}.${member} = ${value};` as const,
      ),
    ),
    "form.reset();",
    'form.innerHTML = "<input>";',
  ],
  "another-kind.ts": [
    ...fieldsOfAForm,
    'select.size = "5";',
    "input.name = 5;",
    "input.disabled = null;",
    "export const fields = [form, area, option, group, button, set];",
  ],
  "changes-the-tree.ts": [
    'import { type Comment, HTMLSelectElement, HTMLTemplateElement, parse, type Text } from "lumeki";',
    'const document = parse("<p>a</p><template></template><select><option>a</option></select>");',
    'const element = document.createElementNS("http://www.w3.org/2000/svg", "svg");',
    'const text: Text = document.createTextNode("a");',
    "const comment = {} as Comment;",
    'const template = document.querySelector("template");',
    'const select = document.querySelector("select");',
    "if (!(template instanceof HTMLTemplateElement && select instanceof HTMLSelectElement)) throw new Error();",
    "const { content } = template;",
    "if (content === undefined) throw new Error();",
    ...["element", "text", "comment", "content"].flatMap((node) =>
      ["textContent", "nodeValue"].flatMap((member) =>
        ['"a"', "null"].map(
          (value) => `${node}.${member} = ${value};` as const,
        ),
      ),
    ),
    'element.setAttribute("a", "b");',
    'element.removeAttribute("a");',
    'const made = document.createElement("i");',
    "element.appendChild(text);",
    "element.insertBefore(made, text);",
    "element.insertBefore(made, null);",
    "element.removeChild(made);",
    'element.append("a", made, text);',
    'content.append("a", made);',
    "document.append(comment);",
    "document.body.appendChild(content);",
    "for (const each of [made, text, comment]) each.remove();",
    "select.remove(0);",
    "select.remove();",
    'element.className = "a";',
  ],
  "what-a-change-gives.ts": [
    'import { parse } from "lumeki";',
    'const document = parse("<p>a</p>");',
    'export const ofAField = document.createElement("input").value;',
    'export const ofAParagraph = document.createElement("p").value;',
    'const element = document.createElement("p");',
    'export const appended = document.body.appendChild(element).getAttribute("a");',
    'export const inserted = document.body.insertBefore(element, null).getAttribute("a");',
    'export const removed = document.body.removeChild(element).getAttribute("a");',
  ],
  "always-there.ts": [
    typesOfNodes,
    ...kindsWithAText.map(
      (kind) =>
        `export const textOf${kind} = ({} as ${kind}).textContent.length;` as const,
    ),
    ...[...kindsWithAText, "DocumentType"].map(
      (kind) =>
        `export const titleFor${kind} = ({} as ${kind}).ownerDocument.title;` as const,
    ),
    ...["documentElement", "head", "body"].map(
      (part) =>
        `export const ${part} = ({} as Document).${part}.localName;` as const,
    ),
  ],
  "never-there.ts": [
    typesOfNodes,
    "export const textOfADocument: null = ({} as Document).textContent;",
    "export const textOfADoctype: null = ({} as DocumentType).textContent;",
    "export const documentOfADocument: null = ({} as Document).ownerDocument;",
  ],
  "unknown-kind.ts": [
    'import { type ParentNode, parse } from "lumeki";',
    'const child = parse("<p>a</p>").body.firstChild;',
    "if (child === null) throw new Error();",
    "export const textOfAChild = child.textContent.length;",
    "export const titleForAChild = child.ownerDocument.title;",
    "export const textOfAHolder = ({} as ParentNode).textContent.length;",
    "export const titleForAHolder = ({} as ParentNode).ownerDocument.title;",
  ],
  "holder-of-elements.ts": [
    typesOfNodes,
    'function found(holder: ParentNode) { return [holder.children.length, holder.querySelector("p"), holder.querySelectorAll("p").length]; }',
    "export const inEach = [found({} as Document), found({} as DocumentFragment), found({} as Element)];",
    "export const inAText = found({} as Text);",
  ],
  "type-as-a-value.ts": [
    'import { ParentNode, parse } from "lumeki";',
    'export const isOne = parse("") instanceof ParentNode;',
  ],
};

const lineThatSetsTheForm =
  files["fills-a-form.ts"].indexOf("input.form = null;") + 1;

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
  assert.equal(reports.length, 3);
  assert.match(reports[0], /^\(2,.*Expected 0 type arguments, but got 1/u);
  assert.match(reports[1], /^\(3,.*Expected 0 type arguments, but got 1/u);
  assert.match(reports[2], /^\(4,.*Expected 0 type arguments, but got 1/u);
});

test("missing-parts: A test that asks for the class of an element", () => {
  const [report, ...others] = reportsOn("class-of-an-element.ts");
  assert.match(report, /^\(3,.*'value' does not exist on type/u);
  assert.deepEqual(others, []);
});

test("missing-parts: A test that fills a form and sends it", () => {
  const [report, ...others] = reportsOn("fills-a-form.ts");
  assert.ok(
    report.startsWith(`(${String(lineThatSetsTheForm)},`) &&
      report.includes("Cannot assign to 'form'"),
    report,
  );
  assert.deepEqual(others, []);
});

test("missing-parts: A test that sets each member that is held", () => {
  assert.deepEqual(reportsOn("sets-each-member.ts"), []);
});

test("missing-parts: A test that sets a value of another kind", () => {
  const lines = files["another-kind.ts"];
  assert.deepEqual(
    reportsOn("another-kind.ts").map((report) =>
      report.slice(0, report.indexOf(",") + 1),
    ),
    ['select.size = "5";', "input.name = 5;", "input.disabled = null;"].map(
      (line) => `(${String(lines.indexOf(line) + 1)},` as const,
    ),
  );
});

test("missing-parts: A test that changes the tree", () => {
  const [report, ...others] = reportsOn("changes-the-tree.ts");
  assert.ok(
    report.startsWith(`(${String(files["changes-the-tree.ts"].length)},`) &&
      report.includes("Cannot assign to 'className'"),
    report,
  );
  assert.deepEqual(others, []);
});

test("missing-parts: What a call that changes the tree gives", () => {
  const [report, ...others] = reportsOn("what-a-change-gives.ts");
  assert.match(report, /^\(4,.*'value' does not exist on type/u);
  assert.deepEqual(others, []);
});

test("missing-parts: A test that reads what is always there", () => {
  assert.deepEqual(reportsOn("always-there.ts"), []);
});

test("missing-parts: A test that reads what is never there", () => {
  assert.deepEqual(reportsOn("never-there.ts"), []);
});

test("missing-parts: A test that reads a node of an unknown kind", () => {
  const reports = reportsOn("unknown-kind.ts");
  assert.deepEqual(
    reports.map((report) => report.slice(0, "(4,".length)),
    ["(4,", "(5,", "(6,", "(7,"],
  );
  for (const report of reports) assert.match(report, /is possibly 'null'/u);
});

test("missing-parts: A function that takes what holds elements", () => {
  const [report, ...others] = reportsOn("holder-of-elements.ts");
  assert.match(
    report,
    /^\(4,.*'Text' is not assignable to parameter of type 'ParentNode'/u,
  );
  assert.deepEqual(others, []);
});

test("missing-parts: A test that uses the type as a value", () => {
  const [report, ...others] = reportsOn("type-as-a-value.ts");
  assert.match(report, /^\(2,.*'ParentNode' cannot be used as a value/u);
  assert.deepEqual(others, []);
});
