import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { test } from "node:test";

import {
  FormData,
  HTMLFormElement,
  HTMLInputElement,
  HTMLOptionElement,
  HTMLSelectElement,
  HTMLTextAreaElement,
  parse,
} from "lumeki";
import { Element } from "lumeki/src/nodes/element";
import { readTwice } from "lumeki/test/beside-jsdom";
import { allIn, firstIn, htmlOf, inputsOf, memberOf } from "lumeki/test/fields";

const contained = 16;
const following = 4;
const preceding = 2;
const order = preceding + following;
const disconnected = 1;

function fieldNamedA(document: ReturnType<typeof parse>) {
  const field = document.createElement("input");
  field.setAttribute("name", "a");
  field.setAttribute("value", "1");
  return field;
}

test("changing: Nodes that are in no document", () => {
  const document = parse("");
  const [one, other] = ["p", "b"].map((name) => document.createElement(name));
  const text = one.appendChild(document.createTextNode("a"));
  const positions = () => [
    one.compareDocumentPosition(text),
    one.compareDocumentPosition(other),
    other.compareDocumentPosition(one),
  ];
  const [ofTheText, ofTheOther, fromTheOther] = positions();
  assert.equal(ofTheText, contained + following);
  assert.equal(ofTheOther & disconnected, disconnected);
  assert.equal(fromTheOther & disconnected, disconnected);
  assert.deepEqual(
    new Set([ofTheOther, fromTheOther].map((position) => position & order)),
    new Set([preceding, following]),
  );
  assert.deepEqual(positions(), [ofTheText, ofTheOther, fromTheOther]);
});

test("changing: An id and a title that are put in later", () => {
  const document = parse("");
  assert.equal(document.getElementById("a"), null);
  assert.equal(document.title, "");
  const element = document.createElement("p");
  element.setAttribute("id", "a");
  document.body.appendChild(element);
  const title = document.createElement("title");
  title.textContent = "t";
  document.head.appendChild(title);
  assert.equal(document.getElementById("a"), element);
  assert.equal(document.title, "t");
});

test("changing: A field that is put into a form", () => {
  const document = parse("<form></form><form></form>");
  const [first, second] = allIn(document, "form", HTMLFormElement);
  const field = fieldNamedA(document);
  for (const [form, other] of [
    [first, second],
    [second, first],
  ] as const) {
    form.appendChild(field);
    assert.equal(field.form, form);
    assert.deepEqual(Array.from(form.elements), [field]);
    assert.deepEqual(Array.from(new FormData(form)), [["a", "1"]]);
    assert.equal(other.elements.length, 0);
    assert.deepEqual(Array.from(new FormData(other)), []);
  }
});

test("changing: A form that a test makes", () => {
  const document = parse("");
  const form = document.createElement("form");
  const field = fieldNamedA(document);
  form.appendChild(field);
  document.body.appendChild(form);
  assert.equal(field.form, form);
  assert.deepEqual(Array.from(new FormData(form)), [["a", "1"]]);
});

interface Marked {
  setAttribute: (name: string, value: string) => void;
}

function asACheckedRadioButton<Field extends Marked>(field: Field) {
  field.setAttribute("type", "radio");
  field.setAttribute("name", "r");
  field.setAttribute("checked", "");
  return field;
}

test("changing: A radio button that is put in before a checked one", () => {
  const { ours, theirs } = readTwice(
    '<form><input type="radio" name="r" checked></form>',
  );
  const there = firstIn(ours, "input", HTMLInputElement);
  const made = asACheckedRadioButton(ours.createElement("input"));
  there.parentNode?.insertBefore(made, there);
  assert.deepEqual([made.checked, there.checked], [true, false]);
  assert.deepEqual(
    inputsOf(htmlOf(ours)).map(({ checked }) => checked),
    [false, true],
  );

  const thereInJsdom = theirs.querySelector("input");
  assert.ok(thereInJsdom);
  const madeByJsdom = asACheckedRadioButton(theirs.createElement("input"));
  thereInJsdom.parentNode?.insertBefore(madeByJsdom, thereInJsdom);
  assert.equal(htmlOf(ours), theirs.documentElement.outerHTML);
  assert.deepEqual([madeByJsdom.checked, thereInJsdom.checked], [true, false]);
});

type PartOfADocument = "documentElement" | "head" | "body";

function assertHoldsNo(
  document: ReturnType<typeof parse>,
  part: PartOfADocument,
) {
  assert.throws(() => document[part], new RegExp(` ${part}: `, "u"));
}

test("changing: A part of the document that was taken out", () => {
  const document = parse("<p>a</p>");
  const { documentElement, head, body } = document;
  for (const [part, node] of [
    ["body", body],
    ["head", head],
    ["documentElement", documentElement],
  ] as const) {
    assert.equal(document[part], node);
    node.remove();
    assertHoldsNo(document, part);
  }
  assertHoldsNo(document, "body");
});

test("changing: An element of the name body that is no body of the document", () => {
  const document = parse("<p>a</p>");
  const { documentElement, head, body } = document;
  const parts = ["body", "head"] as const;
  const assertHoldsNeither = () => {
    for (const part of parts) assertHoldsNo(document, part);
  };
  body.remove();
  head.remove();
  for (const part of parts)
    documentElement.appendChild(
      document.createElementNS("http://www.w3.org/2000/svg", part),
    );
  assertHoldsNeither();
  const around = documentElement.appendChild(document.createElement("div"));
  for (const part of parts) around.appendChild(document.createElement(part));
  assertHoldsNeither();
  documentElement.remove();
  document.appendChild(around);
  assertHoldsNeither();
});

test("changing: The first of two bodies, and a frameset", () => {
  const document = parse("<p>a</p>");
  const { documentElement, head, body } = document;
  for (const part of ["body", "head"])
    documentElement.appendChild(document.createElement(part));
  assert.equal(document.body, body);
  assert.equal(document.head, head);

  const frames = parse("<frameset><frame></frameset>");
  const frameset = frames.querySelector("frameset");
  assert.ok(frameset);
  frames.body.appendChild(frames.createElement("p"));
  assert.equal(frames.body, frameset);
});

test("changing: A radio button that stands in no tree", () => {
  const made = asACheckedRadioButton(parse("").createElement("input"));
  assert.equal(made.checked, true);
  assert.equal(made.matches(":checked"), true);
});

test("changing: Attributes that a test sets on an element of SVG", () => {
  const { ours, theirs } = readTwice("<svg><use></use></svg>");
  const use = firstIn(ours, "use", Element);
  const useOfJsdom = theirs.querySelector("use");
  assert.ok(useOfJsdom);
  for (const [document, element] of [
    [ours, use],
    [theirs, useOfJsdom],
  ] as const) {
    element.setAttribute("xlink:href", "#a");
    element.setAttribute("data-Foo", "1");
    assert.equal(document.querySelector("[xlink\\:href]"), element);
    assert.deepEqual(Object.keys(element.dataset), []);
  }
});

test("changing: A select that a test puts into a select", () => {
  const document = parse("<select><option>1</select>");
  const outer = firstIn(document, "select", HTMLSelectElement);
  const options = Array.from(outer.options);
  const inner = outer.appendChild(document.createElement("select"));
  const option = inner.appendChild(document.createElement("option"));
  assert.equal(options.length, 1);
  assert.deepEqual(Array.from(outer.options), options);
  assert.deepEqual(Array.from(inner.options), [option]);
});

test("changing: A part of the document that is put back", () => {
  const document = parse("<p>a</p>");
  const { documentElement, body } = document;
  body.remove();
  documentElement.appendChild(body);
  assert.equal(document.body, body);
  body.remove();
  const made = documentElement.appendChild(document.createElement("body"));
  assert.equal(document.body, made);
  documentElement.remove();
  document.appendChild(documentElement);
  assert.equal(document.documentElement, documentElement);
});

test("changing: The first of two with one id and of two titles", () => {
  const document = parse('<title>of the page</title><p id="a"></p>');
  const ofThePage = document.getElementById("a");
  assert.ok(ofThePage);
  const element = document.createElement("p");
  element.setAttribute("id", "a");
  document.body.insertBefore(element, ofThePage);
  const title = document.createElement("title");
  title.textContent = "put in";
  document.head.insertBefore(title, document.head.firstChild);
  assert.equal(document.getElementById("a"), element);
  assert.equal(document.title, "put in");
  element.remove();
  title.remove();
  assert.equal(document.getElementById("a"), ofThePage);
  assert.equal(document.title, "of the page");
});

test("changing: A field whose attribute form is set", () => {
  const document = parse(
    '<form><input name="a"></form><form id="other"></form>',
  );
  const [around, other] = allIn(document, "form", HTMLFormElement);
  const field = firstIn(document, "input", HTMLInputElement);
  field.setAttribute("form", "other");
  assert.equal(field.form, other);
  assert.deepEqual(Array.from(other.elements), [field]);
  assert.equal(around.elements.length, 0);
});

test("changing: A field with the attribute form that stands in no document", () => {
  const document = parse(
    '<form><input form="other"></form><form id="other"></form>',
  );
  const [around, other] = allIn(document, "form", HTMLFormElement);
  const field = firstIn(document, "input", HTMLInputElement);
  assert.equal(field.form, other);
  around.remove();
  assert.equal(field.form, around);
  assert.equal(other.elements.length, 0);
  field.remove();
  assert.equal(field.form, null);
  assert.equal(other.elements.length, 0);
});

function stateReadFromThePageOf(document: ReturnType<typeof parse>) {
  return [
    firstIn(document, "#plain", HTMLInputElement).value,
    firstIn(document, "#box", HTMLInputElement).checked,
    firstIn(document, "select", HTMLSelectElement).selectedIndex,
    firstIn(document, "textarea", HTMLTextAreaElement).value,
  ];
}

test("changing: The state of a field after its attributes and its content change", () => {
  const document = parse(
    '<input id="plain"><input id="set"><input id="box" type="checkbox"><select><option>1<option id="second">2</select><textarea>q</textarea>',
  );
  const set = firstIn(document, "#set", HTMLInputElement);
  set.value = "set by the test";
  for (const [selector, attribute] of [
    ["#plain", "value"],
    ["#set", "value"],
    ["#box", "checked"],
    ["#second", "selected"],
  ] as const)
    firstIn(document, selector, Element).setAttribute(attribute, "attribute");
  firstIn(document, "textarea", HTMLTextAreaElement).append("r");
  assert.equal(set.value, "set by the test");
  assert.deepEqual(stateReadFromThePageOf(document), [
    "attribute",
    true,
    1,
    "qr",
  ]);
  assert.deepEqual(
    stateReadFromThePageOf(document),
    stateReadFromThePageOf(parse(htmlOf(document))),
  );
});

test("changing: A node held before the first change", () => {
  const document = parse(
    '<input id="text"><input id="box" type="checkbox"><select><option>1<option id="option">2</select>',
  );
  const text = firstIn(document, "#text", HTMLInputElement);
  const box = firstIn(document, "#box", HTMLInputElement);
  const option = firstIn(document, "#option", HTMLOptionElement);
  text.value = "a";
  box.checked = true;
  option.selected = true;
  for (const node of [text, box, option]) Object.assign(node, { mark: "m" });
  document.body.appendChild(document.createElement("p"));
  assert.equal(document.querySelector("#text"), text);
  assert.equal(document.querySelector("#box"), box);
  assert.equal(document.querySelector("#option"), option);
  assert.equal(text.value, "a");
  assert.equal(box.checked, true);
  assert.equal(option.selected, true);
  assert.equal(firstIn(document, "select", HTMLSelectElement).selectedIndex, 1);
  for (const node of [text, box, option])
    assert.equal(memberOf(node, "mark"), "m");
});

test("changing: A node that a test made", () => {
  const document = parse("");
  const made = Object.assign(document.createElement("p"), { mark: "m" });
  document.body.appendChild(made);
  assert.equal(document.querySelector("p"), made);
  assert.equal(document.body.lastChild, made);
  assert.equal(memberOf(document.body.lastChild, "mark"), "m");
});

test("changing: A subtree that is taken out and put back", () => {
  const document = parse("<ul><li>1<li>2</ul><p></p>");
  const list = firstIn(document, "ul", Element);
  const items = Array.from(list.children);
  list.remove();
  assert.equal(document.querySelector("li"), null);
  assert.equal(items.length, 2);
  assert.deepEqual(Array.from(list.children), items);
  document.body.appendChild(list);
  assert.equal(document.body.lastChild, list);
  assert.deepEqual(Array.from(document.querySelectorAll("li")), items);
});

test("changing: Lists and a dataset read before a change", () => {
  const document = parse(
    '<form class="a" data-a="1"><input><select><option>1</select></form>',
  );
  const form = firstIn(document, "form", HTMLFormElement);
  const select = firstIn(form, "select", HTMLSelectElement);
  const readAll = () => ({
    children: form.children,
    childNodes: form.childNodes,
    attributes: form.attributes,
    classList: form.classList,
    dataset: form.dataset,
    elements: form.elements,
    options: select.options,
    found: document.querySelectorAll("input"),
  });
  const contentsOf = ({
    attributes,
    dataset,
    ...lists
  }: ReturnType<typeof readAll>) => ({
    attributes: Array.from(attributes, ({ name, value }) => [name, value]),
    dataset: { ...dataset },
    ...Object.fromEntries(
      Object.entries(lists).map(([name, list]) => [
        name,
        Array.from<unknown>(list),
      ]),
    ),
  });
  const [input] = form.children;
  const [option] = select.options;
  const before = {
    children: [input, select],
    childNodes: [input, select],
    attributes: [
      ["class", "a"],
      ["data-a", "1"],
    ],
    classList: ["a"],
    dataset: { a: "1" },
    elements: [input, select],
    options: [option],
    found: [input],
  };
  const kept = readAll();
  assert.deepEqual(contentsOf(kept), before);

  const field = form.appendChild(document.createElement("input"));
  const added = select.appendChild(document.createElement("option"));
  form.setAttribute("class", "b c");
  form.setAttribute("data-a", "2");
  assert.deepEqual(contentsOf(kept), before);
  assert.deepEqual(contentsOf(readAll()), {
    children: [input, select, field],
    childNodes: [input, select, field],
    attributes: [
      ["class", "b c"],
      ["data-a", "2"],
    ],
    classList: ["b", "c"],
    dataset: { a: "2" },
    elements: [input, select, field],
    options: [option, added],
    found: [input, field],
  });
});

test("changing: An item held while its list is out", () => {
  const written = execFileSync(
    process.execPath,
    ["--expose-gc", join(import.meta.dirname, "hold-an-item.ts")],
    { encoding: "utf8" },
  );
  assert.deepEqual(JSON.parse(written), {
    isTheList: true,
    items: ["1", "2"],
    holdsTheItem: true,
  });
});
