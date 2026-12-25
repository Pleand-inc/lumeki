import assert from "node:assert/strict";
import { test } from "node:test";

import * as lumeki from "lumeki";
import { HTMLInputElement, HTMLSelectElement, parse } from "lumeki";
import members from "lumeki/src/members-of-the-dom.json" with { type: "json" };
import { Text } from "lumeki/src/nodes/character-data";
import { Element } from "lumeki/src/nodes/element";
import { readTwice } from "lumeki/test/beside-jsdom";
import {
  allIn,
  assertIsNotHeld,
  assertIsRefused,
  called,
  firstIn,
  htmlOf,
  memberOf,
} from "lumeki/test/fields";
import { contentOf } from "lumeki/test/holders";

const html = "http://www.w3.org/1999/xhtml";
const svg = "http://www.w3.org/2000/svg";
const mathml = "http://www.w3.org/1998/Math/MathML";

function textsOf(elements: Iterable<Element>) {
  return Array.from(elements, (element) => element.textContent);
}

function dataOf(nodes: Iterable<object>) {
  return Array.from(nodes, (node) => memberOf(node, "data"));
}

function attributesOf(element: Element) {
  return Array.from(element.attributes, ({ name, value }) => [name, value]);
}

function contentIn(document: ReturnType<typeof parse>) {
  const content = contentOf(document.querySelector("template"));
  assert.ok(content);
  return content;
}

test("changing: An element of each kind and a text", () => {
  const document = parse("");
  const elements = [
    document.createElement("DIV"),
    document.createElementNS(html, "P"),
    document.createElementNS(svg, "linearGradient"),
    document.createElementNS(mathml, "mi"),
  ];
  const three = called(document, "createTextNode", [3]);
  assert.ok(three instanceof Text);
  const texts = [document.createTextNode("a"), three];
  assert.deepEqual(
    elements.map(({ localName, namespaceURI }) => [localName, namespaceURI]),
    [
      ["div", html],
      ["P", html],
      ["linearGradient", svg],
      ["mi", mathml],
    ],
  );
  assert.deepEqual(dataOf(texts), ["a", "3"]);
  for (const node of [...elements, ...texts]) {
    assert.equal(node.parentNode, null);
    assert.equal(node.ownerDocument, document);
  }
  const page = parse("<div></div><p></p><svg></svg><math></math>a");
  const text = page.body.lastChild;
  assert.deepEqual(
    [...elements, ...texts].map((node) => node.constructor),
    [
      ...["div", "p", "svg", "math"].map(
        (name) => page.querySelector(name)?.constructor,
      ),
      text?.constructor,
      text?.constructor,
    ],
  );
});

test("changing: A template that a test makes", () => {
  const document = parse("");
  const template = document.createElement("template");
  const { content } = template;
  assert.ok(content);
  assert.equal(template.content, content);
  const element = content.appendChild(document.createElement("i"));
  assert.deepEqual(Array.from(content.childNodes), [element]);
  assert.equal(template.childNodes.length, 0);
});

test("changing: An element of each tag that has a class of its own", async (context) => {
  const document = parse("");
  const interfaces = new Map(Object.entries(members.interfaceOfATag.html));
  for (const tag of [
    "form",
    "input",
    "textarea",
    "select",
    "option",
    "optgroup",
    "button",
    "fieldset",
    "output",
    "object",
    "template",
  ])
    await context.test(tag, () => {
      const Class = memberOf(lumeki, interfaces.get(tag) ?? "");
      assert.ok(typeof Class === "function");
      assert.ok(document.createElement(tag) instanceof Class);
    });
  for (const input of [
    document.createElement("input"),
    document.createElementNS(html, "input"),
  ]) {
    assert.ok(input instanceof HTMLInputElement);
    input.value = "a";
    assert.equal(input.value, "a");
  }
});

test("changing: A name that the standard refuses", async (context) => {
  const document = parse("");
  for (const [what, change] of [
    ["the empty name", () => document.createElement("")],
    ["a name with a space", () => document.createElement("a b")],
    [
      "a name with a space in the namespace of SVG",
      () => document.createElementNS(svg, "a b"),
    ],
  ] as const)
    await context.test(what, () => {
      assertIsRefused(change, "InvalidCharacterError");
    });
});

test("changing: A namespace and a prefix that are not held", () => {
  const document = parse("");
  assertIsNotHeld(
    () => document.createElementNS("urn:other", "a"),
    ["the namespace urn:other"],
  );
  assertIsNotHeld(
    () => document.createElementNS(svg, "svg:rect"),
    ["the prefix svg"],
  );
});

test("changing: A node at the end and before another", () => {
  const { ours, theirs } = readTwice("<ul><li>first<li>second</ul>");
  const list = firstIn(ours, "ul", Element);
  const appended = ours.createElement("li");
  appended.textContent = "appended";
  const inserted = ours.createElement("li");
  assert.equal(list.appendChild(appended), appended);
  assert.equal(list.insertBefore(inserted, list.firstChild), inserted);
  assert.deepEqual(textsOf(list.children), ["", "first", "second", "appended"]);

  const listOfJsdom = theirs.querySelector("ul");
  assert.ok(listOfJsdom);
  const last = theirs.createElement("li");
  last.textContent = "appended";
  listOfJsdom.appendChild(last);
  listOfJsdom.insertBefore(theirs.createElement("li"), listOfJsdom.firstChild);
  assert.equal(list.innerHTML, listOfJsdom.innerHTML);
});

test("changing: A node that is moved", () => {
  const document = parse("<ul><li>1<li>2</ul><ul><li>3</ul>");
  const [first, second] = allIn(document, "ul", Element);
  const item = firstIn(first, "li", Element);
  second.appendChild(item);
  assert.deepEqual(textsOf(first.children), ["2"]);
  assert.deepEqual(textsOf(second.children), ["3", "1"]);
  assert.equal(second.lastChild, item);
  assert.equal(item.parentNode, second);
});

test("changing: A node before nothing and before itself", () => {
  const list = firstIn(parse("<ul><li>1<li>2<li>3</ul>"), "ul", Element);
  const item = firstIn(list, "li", Element);
  list.insertBefore(item, null);
  assert.deepEqual(textsOf(list.children), ["2", "3", "1"]);
  const [, middle] = list.children;
  list.insertBefore(middle, middle);
  assert.deepEqual(textsOf(list.children), ["2", "3", "1"]);
  list.insertBefore(item, item);
  assert.deepEqual(textsOf(list.children), ["2", "3", "1"]);
});

test("changing: Several nodes and texts at once", () => {
  const document = parse("<p></p>");
  const paragraph = firstIn(document, "p", Element);
  const bold = document.createElement("b");
  assert.equal(called(paragraph, "append", ["a", bold, "c"]), undefined);
  assert.deepEqual(
    Array.from(paragraph.childNodes, ({ nodeName }) => nodeName),
    ["#text", "B", "#text"],
  );
  assert.equal(paragraph.childNodes[1], bold);
  assert.equal(paragraph.textContent, "ac");
});

test("changing: The content of a template", () => {
  const document = parse(
    "<ul><li>1</ul><template><li>2</li><li>3</li></template>",
  );
  const list = firstIn(document, "ul", Element);
  const content = contentIn(document);
  assert.equal(list.appendChild(content), content);
  assert.deepEqual(textsOf(list.children), ["1", "2", "3"]);
  assert.equal(content.childNodes.length, 0);
});

test("changing: A node that is taken out", () => {
  const document = parse("<ul><li>1<li>2<li>3</ul>");
  const list = firstIn(document, "ul", Element);
  const [first, , last] = list.children;
  assert.equal(list.removeChild(first), first);
  assert.equal(called(last, "remove", []), undefined);
  assert.deepEqual(textsOf(list.children), ["2"]);
  for (const [item, text] of [
    [first, "1"],
    [last, "3"],
  ] as const) {
    assert.equal(item.parentNode, null);
    assert.equal(item.textContent, text);
  }
  const written = htmlOf(document);
  assert.equal(called(last, "remove", []), undefined);
  assert.equal(last.parentNode, null);
  assert.equal(htmlOf(document), written);
});

test("changing: An option that a select takes out", () => {
  const document = parse("<p><select><option>1<option>2</select></p>");
  const select = firstIn(document, "select", HTMLSelectElement);
  select.remove(0);
  assert.equal(select.parentNode, document.querySelector("p"));
  assert.deepEqual(textsOf(select.options), ["2"]);
});

test("changing: What the standard refuses", async (context) => {
  const document = parse("<!doctype html><main><p>a<b></b></p></main><i></i>");
  const [main, paragraph, bold, other] = ["main", "p", "b", "i"].map(
    (selector) => firstIn(document, selector, Element),
  );
  const { firstChild } = paragraph;
  assert.ok(firstChild);
  const written = htmlOf(document);
  for (const [what, change, name] of [
    [
      "an element inside itself",
      () => bold.appendChild(main),
      "HierarchyRequestError",
    ],
    [
      "an element in a text",
      () => firstChild.appendChild(other),
      "HierarchyRequestError",
    ],
    [
      "before a node that is no child",
      () => main.insertBefore(other, bold),
      "NotFoundError",
    ],
    ["a node that is no child", () => main.removeChild(bold), "NotFoundError"],
    [
      "a text in the document",
      () => document.appendChild(document.createTextNode("a")),
      "HierarchyRequestError",
    ],
    [
      "a second element in the document",
      () => document.appendChild(other),
      "HierarchyRequestError",
    ],
  ] as const)
    await context.test(what, () => {
      assertIsRefused(change, name);
      assert.equal(htmlOf(document), written);
    });
});

test("changing: Several nodes of which one is refused", () => {
  const { ours, theirs } = readTwice(
    "<ul><li>1<li>2</ul><main><p>a</p></main><i></i>",
  );
  const [paragraph, item, main] = ["p", "li", "main"].map((selector) =>
    firstIn(ours, selector, Element),
  );
  assertIsRefused(() => {
    paragraph.append(item, main);
  }, "HierarchyRequestError");
  assert.equal(ours.contains(item), false);
  assert.equal(ours.contains(main), false);

  assert.throws(
    () => {
      theirs
        .querySelector("p")
        ?.append(
          ...["li", "main"].flatMap((selector) =>
            Array.from(theirs.querySelectorAll(selector)).slice(0, 1),
          ),
        );
    },
    { name: "HierarchyRequestError" },
  );
  assert.equal(htmlOf(ours), theirs.documentElement.outerHTML);
});

test("changing: A node of another document", () => {
  const [one, other] = ["<p>a</p>", "<b>c</b>"].map((page) => parse(page));
  const written = [one, other].map(htmlOf);
  const paragraph = firstIn(one, "p", Element);
  assertIsNotHeld(() => other.body.appendChild(paragraph), ["document"]);
  assertIsNotHeld(() => {
    other.body.append("d", paragraph);
  }, ["document"]);
  assert.deepEqual([one, other].map(htmlOf), written);
});

test("changing: A new attribute, a changed one and a removed one", () => {
  const document = parse('<p class="z" id="i"></p>');
  const paragraph = firstIn(document, "p", Element);
  paragraph.setAttribute("data-a", "1");
  paragraph.setAttribute("class", "x y");
  paragraph.removeAttribute("id");
  paragraph.removeAttribute("title");
  assert.deepEqual(attributesOf(paragraph), [
    ["class", "x y"],
    ["data-a", "1"],
  ]);
  assert.equal(paragraph.getAttribute("id"), null);
  assert.equal(paragraph.className, "x y");
  assert.deepEqual(Array.from(paragraph.classList), ["x", "y"]);
  assert.equal(paragraph.dataset.a, "1");
  assert.equal(document.querySelector('.x[data-a="1"]'), paragraph);
});

test("changing: A name in capitals and a value that is no text", () => {
  const document = parse("<p></p><svg></svg>");
  const paragraph = firstIn(document, "p", Element);
  const drawing = firstIn(document, "svg", Element);
  called(paragraph, "setAttribute", ["TabIndex", 3]);
  paragraph.setAttribute("title", "t");
  paragraph.removeAttribute("TITLE");
  drawing.setAttribute("viewBox", "0 0 1 1");
  assert.deepEqual(attributesOf(paragraph), [["tabindex", "3"]]);
  assert.deepEqual(attributesOf(drawing), [["viewBox", "0 0 1 1"]]);
});

test("changing: A name of an attribute that the standard refuses", async (context) => {
  const paragraph = firstIn(parse('<p class="a"></p>'), "p", Element);
  for (const [what, name] of [
    ["the empty name", ""],
    ["a name with a space", "a b"],
  ] as const)
    await context.test(what, () => {
      assertIsRefused(() => {
        paragraph.setAttribute(name, "b");
      }, "InvalidCharacterError");
      assert.deepEqual(attributesOf(paragraph), [["class", "a"]]);
    });
});

test("changing: The type of a field that a test changes", () => {
  const field = firstIn(
    parse('<input type="email">'),
    "input",
    HTMLInputElement,
  );
  field.value = " a b ";
  assert.equal(field.value, "a b");
  assert.equal(field.checkValidity(), false);
  field.setAttribute("type", "text");
  field.value = " a b ";
  assert.equal(field.value, " a b ");
  assert.equal(field.checkValidity(), true);
});

test("changing: The text of an element and of a fragment", () => {
  const document = parse(
    "<p>a<b>b</b></p><template><i>1</i><i>2</i></template>",
  );
  const paragraph = firstIn(document, "p", Element);
  paragraph.textContent = "a<b>";
  assert.deepEqual(dataOf(paragraph.childNodes), ["a<b>"]);
  assert.equal(paragraph.innerHTML, "a&lt;b&gt;");
  paragraph.textContent = "";
  assert.equal(paragraph.childNodes.length, 0);
  paragraph.textContent = "c";
  assert.deepEqual(dataOf(paragraph.childNodes), ["c"]);
  paragraph.textContent = null;
  assert.equal(paragraph.childNodes.length, 0);

  const content = contentIn(document);
  content.textContent = "d";
  assert.deepEqual(dataOf(content.childNodes), ["d"]);
  content.textContent = "";
  assert.equal(content.childNodes.length, 0);
  content.textContent = "e";
  assert.deepEqual(dataOf(content.childNodes), ["e"]);
  content.textContent = null;
  assert.equal(content.childNodes.length, 0);
});

const membersThatSetData = ["nodeValue", "textContent"] as const;

test("changing: The data of a text and of a comment", () => {
  const { childNodes } = firstIn(parse("<p>a<!--b--></p>"), "p", Element);
  for (const node of childNodes)
    for (const member of membersThatSetData) {
      node[member] = member;
      assert.equal(memberOf(node, "data"), member);
      node[member] = null;
      assert.equal(memberOf(node, "data"), "");
    }
});

test("changing: A node that holds no text of its own", () => {
  const document = parse("<!doctype html><p>a</p><template>b</template>");
  const content = contentIn(document);
  const { doctype } = document;
  assert.ok(doctype);
  const written = htmlOf(document);
  for (const node of [document, doctype])
    for (const member of ["textContent", "nodeValue"])
      assert.ok(Reflect.set(node, member, "c"), member);
  for (const node of [firstIn(document, "p", Element), content])
    node.nodeValue = "c";
  assert.equal(htmlOf(document), written);
  assert.deepEqual(dataOf(content.childNodes), ["b"]);
});

test("changing: A value that is no text", () => {
  const document = parse("<p>a</p><b>c<!--d--></b>");
  const paragraph = firstIn(document, "p", Element);
  Reflect.set(paragraph, "textContent", 3);
  assert.deepEqual(dataOf(paragraph.childNodes), ["3"]);
  Reflect.set(paragraph, "textContent", undefined);
  assert.equal(paragraph.childNodes.length, 0);
  for (const node of firstIn(document, "b", Element).childNodes)
    for (const member of membersThatSetData) {
      Reflect.set(node, member, 3);
      assert.equal(memberOf(node, "data"), "3");
      Reflect.set(node, member, undefined);
      assert.equal(memberOf(node, "data"), "");
    }
});

test("changing: A value of which JavaScript makes no text", () => {
  const paragraph = firstIn(parse("<p>a<b>c</b></p>"), "p", Element);
  const held = Array.from(paragraph.childNodes);
  for (const value of [{ __proto__: null }, Symbol("a")])
    assert.throws(
      () => Reflect.set(paragraph, "textContent", value),
      TypeError,
    );
  assert.deepEqual(Array.from(paragraph.childNodes), held);
  assert.equal(paragraph.innerHTML, "a<b>c</b>");
});
