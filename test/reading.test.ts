import assert from "node:assert/strict";
import { test } from "node:test";

import { type Document, type Element, type Node, parse } from "lumeki";
import { readTwice } from "lumeki/test/beside-jsdom";
import { contentOf } from "lumeki/test/holders";

function firstIn(html: string, selector: string) {
  const found = parse(html).querySelector(selector);
  assert.ok(found);
  return found;
}

test("reading: Texts, a comment and a template", () => {
  const document = parse(
    "<!doctype html><p>a <b>b</b><!--c--><template>d</template></p>",
  );
  const paragraph = document.querySelector("p");
  assert.ok(paragraph);
  assert.equal(paragraph.textContent, "a b");
  assert.equal(paragraph.firstChild?.textContent, "a ");
  assert.equal(paragraph.childNodes[2].textContent, "c");
  assert.equal(contentOf(document.querySelector("template"))?.textContent, "d");
  assert.equal(document.textContent, null);
  assert.equal(document.doctype?.textContent, null);
});

test("reading: Attributes that are there, empty and missing", () => {
  const link = firstIn(
    '<a id="x" class="b a  b" href="" data-row-id="7">',
    "a",
  );
  assert.equal(link.getAttribute("HREF"), "");
  assert.equal(link.getAttribute("class"), "b a  b");
  assert.equal(link.className, "b a  b");
  assert.equal(link.id, "x");
  assert.equal(link.getAttribute("title"), null);
  assert.equal(link.hasAttribute("href"), true);
  assert.equal(link.hasAttribute("title"), false);
  assert.deepEqual(link.getAttributeNames(), [
    "id",
    "class",
    "href",
    "data-row-id",
  ]);
  assert.deepEqual(
    Array.from(link.attributes, ({ name, value }) => [name, value]),
    [
      ["id", "x"],
      ["class", "b a  b"],
      ["href", ""],
      ["data-row-id", "7"],
    ],
  );
  assert.deepEqual(Array.from(link.classList), ["b", "a"]);
  assert.equal(link.dataset.rowId, "7");
});

test("reading: An element without attributes", () => {
  const paragraph = firstIn("<p>", "p");
  assert.equal(paragraph.id, "");
  assert.equal(paragraph.className, "");
  assert.equal(paragraph.attributes.length, 0);
  assert.equal(paragraph.classList.length, 0);
  assert.equal(paragraph.dataset.rowId, undefined);
});

type AnyNode = Node | globalThis.Node;

interface Parent<Child> {
  childNodes: Iterable<Child>;
}

function everyNodeIn<Each extends Parent<Each>>(root: Each) {
  const nodes = [root];
  for (const node of nodes) nodes.push(...node.childNodes);
  return nodes;
}

const relationsOfANode = [
  "parentNode",
  "parentElement",
  "firstChild",
  "lastChild",
  "previousSibling",
  "nextSibling",
] as const;

function relationsIn(document: Document | globalThis.Document) {
  const nodes = everyNodeIn<AnyNode>(document);
  const elements = Array.from<Element | globalThis.Element>(
    document.querySelectorAll("*"),
  );
  const places = new Map<unknown, unknown>(
    nodes.map((node, place) => [node, place]),
  );
  const placeOf = (node: AnyNode | null) => places.get(node) ?? null;
  return {
    nodes: nodes.map((node) => [
      node.nodeName,
      node.hasChildNodes(),
      ...relationsOfANode.map((name) => placeOf(node[name])),
    ]),
    parents: [document, ...elements].map((parent) => [
      parent.childElementCount,
      Array.from<AnyNode, unknown>(parent.children, placeOf),
      placeOf(parent.firstElementChild),
      placeOf(parent.lastElementChild),
    ]),
    elements: elements.map((element) => [
      placeOf(element.previousElementSibling),
      placeOf(element.nextElementSibling),
    ]),
  };
}

interface Placed<Other> {
  contains: (other: Other) => unknown;
  compareDocumentPosition: (other: Other) => unknown;
}

function answersFor<Each extends Placed<Each>>(nodes: Each[]) {
  return nodes.flatMap((one) =>
    nodes.map((other) => [
      one.contains(other),
      one.compareDocumentPosition(other),
    ]),
  );
}

test("reading: Each relation of each node", () => {
  const { ours, theirs } = readTwice(
    `<!doctype html><!--0--><title>t</title><main>a<p>b<i>c</i><!--d--></p> <ul><li>1<li>2<ul><li>3</ul></ul><table>x<tr><td>y</table></main>`,
  );
  assert.deepEqual(relationsIn(ours), relationsIn(theirs));

  const nodesOfOurs = everyNodeIn<Node>(ours);
  const nodesOfTheirs = everyNodeIn<globalThis.Node>(theirs);
  assert.equal(nodesOfOurs.length, nodesOfTheirs.length);
  assert.deepEqual(answersFor(nodesOfOurs), answersFor(nodesOfTheirs));
});

test("reading: The document of a node", () => {
  const document = parse("<p>a</p>");
  const paragraph = document.querySelector("p");
  assert.equal(paragraph?.ownerDocument, document);
  assert.equal(paragraph.firstChild?.ownerDocument, document);
  assert.equal(document.ownerDocument, null);
});

test("reading: One node reached in two ways", () => {
  const document = parse("<ul><li>a</ul>");
  const list = document.querySelector("ul");
  assert.ok(list);
  assert.equal(document.querySelector("li")?.parentNode, list);
});

test("reading: Names of HTML and of SVG", () => {
  const document = parse("<p></p><svg><linearGradient/></svg>");
  const namesOf = (selector: string) => {
    const found = document.querySelector(selector);
    return [
      found?.tagName,
      found?.nodeName,
      found?.localName,
      found?.namespaceURI,
    ];
  };
  assert.deepEqual(namesOf("p"), [
    "P",
    "P",
    "p",
    "http://www.w3.org/1999/xhtml",
  ]);
  assert.deepEqual(namesOf("linearGradient"), [
    "linearGradient",
    "linearGradient",
    "linearGradient",
    "http://www.w3.org/2000/svg",
  ]);
});

function kindsOf(nodes: Record<string, AnyNode | null | undefined>) {
  return Object.entries(nodes).map(([name, node]) => [
    name,
    node?.nodeType,
    node?.nodeName,
  ]);
}

test("reading: Each kind of node", () => {
  const { ours, theirs } = readTwice(
    "<!doctype html><p>a<!--b--></p><template></template>",
  );
  const constants = Object.getOwnPropertyNames(
    theirs.defaultView?.Node ?? {},
  ).filter((name) => name.endsWith("_NODE") || name.includes("_POSITION_"));
  assert.equal(constants.length, 18);

  const oursByClass = {
    Document: ours,
    DocumentType: ours.doctype,
    Element: ours.querySelector("p"),
    Text: ours.querySelector("p")?.firstChild,
    Comment: ours.querySelector("p")?.lastChild,
    DocumentFragment: contentOf(ours.querySelector("template")),
  };
  const theirsByClass = {
    Document: theirs,
    DocumentType: theirs.doctype,
    Element: theirs.querySelector("p"),
    Text: theirs.querySelector("p")?.firstChild,
    Comment: theirs.querySelector("p")?.lastChild,
    DocumentFragment: theirs.querySelector("template")?.content,
  };
  assert.deepEqual(kindsOf(oursByClass), kindsOf(theirsByClass));
  for (const [name, node] of Object.entries(oursByClass)) {
    assert.ok(node);
    assert.equal(node.constructor.name, name);
    for (const constant of constants)
      assert.equal(
        Reflect.get(node, constant),
        Reflect.get(theirs, constant),
        constant,
      );
  }
});

test("reading: The parts of a page", () => {
  const document = parse("<!doctype html><title>t</title><p>a");
  assert.equal(document.documentElement, document.querySelector("html"));
  assert.equal(document.head, document.querySelector("head"));
  assert.equal(document.body, document.querySelector("body"));
  assert.ok(document.body);
  assert.equal(document.doctype?.name, "html");
});

test("reading: A page without a doctype", () => {
  assert.equal(parse("<p>").doctype, null);
});

test("reading: Several titles", () => {
  const document = parse(
    "<body><svg><title>s</title></svg><title> a\n  b </title><title>c</title>",
  );
  assert.equal(document.title, "a b");
});

test("reading: A page without a title", () => {
  assert.equal(parse("<p>").title, "");
});

function namesOfThePartsOf(html: string) {
  const { documentElement, head, body } = parse(html);
  return [documentElement.localName, head.localName, body.localName];
}

test("reading: A page from an empty text", () => {
  assert.deepEqual(namesOfThePartsOf(""), ["html", "head", "body"]);
});

test("reading: A page of frames", () => {
  const html = "<frameset><frame></frameset>";
  assert.deepEqual(namesOfThePartsOf(html), ["html", "head", "frameset"]);
  assert.equal(parse(html).querySelector("body"), null);
});

test("reading: What is escaped and what is not", () => {
  const { ours, theirs } = readTwice(
    `<body><p title="&amp;&lt;&gt;&quot;'&nbsp;">&amp;&lt;&gt;"'&nbsp;</p><script>a<b&&c</script><style>a>b&c</style><!--a<b&--><img src=a><input disabled><noscript>&lt;</noscript><template><p>a</p></template>`,
  );
  const written =
    `<p title="&amp;&lt;&gt;&quot;'&nbsp;">&amp;&lt;&gt;"'&nbsp;</p>` +
    `<script>a<b&&c</script><style>a>b&c</style><!--a<b&-->` +
    `<img src="a"><input disabled=""><noscript>&lt;</noscript>` +
    `<template><p>a</p></template>`;
  assert.equal(ours.body?.innerHTML, written);
  assert.equal(ours.body.outerHTML, `<body>${written}</body>`);
  assert.equal(theirs.body.innerHTML, written);
});

test("reading: A page that is written and parsed again", () => {
  const written = parse(
    `<!doctype html><main id=m class="a b"><h1>x &amp; y</h1><ul><li>1<li>2</ul><table><tr><td>1</table><svg viewBox="0 0 1 1"><linearGradient/></svg><textarea>a</textarea></main>`,
  ).body?.innerHTML;
  assert.ok(written);
  assert.equal(parse(`<!doctype html>${written}`).body?.innerHTML, written);
});
