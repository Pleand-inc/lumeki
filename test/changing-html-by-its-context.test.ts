import assert from "node:assert/strict";
import { test } from "node:test";

import { JSDOM } from "jsdom";
import { type Node, parse } from "lumeki";
import { Element } from "lumeki/src/nodes/element";
import { casesOfFragments } from "lumeki/test/cases-of-html5lib";
import { allIn, firstIn } from "lumeki/test/fields";
import { contentOf } from "lumeki/test/holders";
import { treeAsHtml5libWritesIt } from "lumeki/test/tree-as-html5lib-writes-it";

function linesInside(node: Node) {
  return treeAsHtml5libWritesIt(node)
    .split("\n")
    .map((line) => line.replace(/^\| /u, ""));
}

function linesAfterASet(element: Element, html: string) {
  element.innerHTML = html;
  return linesInside(contentOf(element) ?? element);
}

function contentIn(template: Element) {
  const content = contentOf(template);
  assert.ok(content);
  return content;
}

const namespacesOfHtml5lib = new Map([
  ["svg", "http://www.w3.org/2000/svg"],
  ["math", "http://www.w3.org/1998/Math/MathML"],
]);

function elementOfTheContext(context: string) {
  const document = parse("<!doctype html>");
  const [first, second] = context.split(" ");
  return second === undefined
    ? document.createElement(first)
    : document.createElementNS(namespacesOfHtml5lib.get(first) ?? null, second);
}

test("changing: The fragments of html5lib-tests", async (context) => {
  const cases = casesOfFragments();
  assert.equal(cases.length, 192);
  for (const { name, html, tree, context: written } of cases)
    await context.test(`${name} in ${written}`, () => {
      const element = elementOfTheContext(written);
      element.innerHTML = html;
      assert.equal(treeAsHtml5libWritesIt(contentOf(element) ?? element), tree);
    });
});

test("changing: A context that reads a text in its own way", async (context) => {
  const document = parse(
    "<title></title><script></script><style></style><table><tr></tr></table><select></select><textarea></textarea><ul></ul><div></div>",
  );
  const aTagAsAText = ["<b>a</b>", ['"<b>a</b>"']] as const;
  for (const [selector, html, lines] of [
    ["tr", "<td>a<td>b", ["<td>", '  "a"', "<td>", '  "b"']],
    ["table", "<tr><td>a", ["<tbody>", "  <tr>", "    <td>", '      "a"']],
    [
      "select",
      "<option>a<option>b",
      ["<option>", '  "a"', "<option>", '  "b"'],
    ],
    ["textarea", ...aTagAsAText],
    ["title", ...aTagAsAText],
    ["script", ...aTagAsAText],
    ["style", ...aTagAsAText],
    ["ul", "<li>a<li>b", ["<li>", '  "a"', "<li>", '  "b"']],
    ["div", "<tr><td>a", ['"a"']],
  ] as const)
    await context.test(selector, () => {
      const element = firstIn(document, selector, Element);
      assert.deepEqual(linesAfterASet(element, html), lines);
    });
});

test("changing: A context of SVG and of MathML", () => {
  const document = parse("<svg></svg><math></math><div></div>");
  const [drawing, formula, division] = ["svg", "math", "div"].map((selector) =>
    firstIn(document, selector, Element),
  );
  assert.deepEqual(
    linesAfterASet(
      drawing,
      '<circle r="1"/><foreignObject><p>a</p></foreignObject>',
    ),
    ["<svg circle>", '  r="1"', "<svg foreignObject>", "  <p>", '    "a"'],
  );
  assert.deepEqual(linesAfterASet(formula, "<mi>a</mi>"), [
    "<math mi>",
    '  "a"',
  ]);
  assert.deepEqual(
    linesAfterASet(division, "<svg><circle/></svg><math><mi/></math>"),
    ["<svg svg>", "  <svg circle>", "<math math>", "  <math mi>"],
  );
});

test("changing: An annotation-xml that holds HTML", () => {
  const document = parse(
    '<math><annotation-xml encoding="Text/HTML"></annotation-xml><annotation-xml encoding="APPLICATION/XHTML+XML"></annotation-xml><annotation-xml></annotation-xml><mrow encoding="text/html"></mrow></math><svg><annotation-xml encoding="text/html"></annotation-xml></svg>',
  );
  assert.deepEqual(
    allIn(document, "annotation-xml, mrow", Element).map((element) =>
      linesAfterASet(element, "<x>a</x><![CDATA[b]]>"),
    ),
    ["<x>", "<x>", "<math x>", "<math x>", "<svg x>"].map((line) => [
      line,
      '  "a"',
      '"b"',
    ]),
  );
});

const aFormWithAField = '<form><input name="a"></form>';
const linesOfTheField = ["<input>", '  name="a"'];
const linesOfTheForm = [
  "<form>",
  ...linesOfTheField.map((line) => `  ${line}`),
];

test("changing: A form around the context", async (context) => {
  const document = parse(
    "<form><div></div><section><article><div></div></article></section></form><div></div><svg><form><foreignObject><div></div></foreignObject></form></svg>",
  );
  const [inAForm, deepInAForm, inNone, inAFormOfSvg] = allIn(
    document,
    "div",
    Element,
  );
  for (const { name, element, lines } of [
    { name: "a div in a form", element: inAForm, lines: linesOfTheField },
    {
      name: "a div deep in a form",
      element: deepInAForm,
      lines: linesOfTheField,
    },
    {
      name: "a form",
      element: firstIn(document, "form", Element),
      lines: linesOfTheField,
    },
    { name: "a div in no form", element: inNone, lines: linesOfTheForm },
    {
      name: "a div in a form of SVG",
      element: inAFormOfSvg,
      lines: linesOfTheForm,
    },
  ])
    await context.test(name, () => {
      assert.deepEqual(linesAfterASet(element, aFormWithAField), lines);
    });
});

test("changing: Forms in the text of a template", async (context) => {
  const document = parse(
    "<template></template><form><template><div></div></template></form>",
  );
  const [inNone, inAForm] = allIn(document, "template", Element);
  const inTheContent = firstIn(contentIn(inAForm), "div", Element);
  const twoForms = "<form>a<form>b</form></form>";
  for (const { name, element, html, lines } of [
    {
      name: "a div in the content of a template in a form",
      element: inTheContent,
      html: aFormWithAField,
      lines: linesOfTheForm,
    },
    {
      name: "a template in no form",
      element: inNone,
      html: twoForms,
      lines: ["<form>", '  "ab"'],
    },
    {
      name: "a template in a form",
      element: inAForm,
      html: twoForms,
      lines: ['"ab"'],
    },
  ])
    await context.test(name, () => {
      assert.deepEqual(linesAfterASet(element, html), lines);
    });
});

test("changing: A page in quirks mode", async (context) => {
  const page =
    "<div></div><template><section><div></div></section><template><section><div></div></section></template></template>";
  const quirks = parse(page);
  const template = firstIn(quirks, "template", Element);
  const content = contentIn(template);
  const inTheContent = firstIn(content, "div", Element);
  const contentInside = contentIn(firstIn(content, "template", Element));
  const takenOut = firstIn(
    contentIn(firstIn(parse(page), "template", Element)),
    "div",
    Element,
  );
  takenOut.remove();
  const inTheParagraph = ["<p>", '  "a"', "  <table>"];
  const afterTheParagraph = ["<p>", '  "a"', "<table>"];
  for (const { name, element, lines } of [
    {
      name: "a div",
      element: firstIn(quirks, "div", Element),
      lines: inTheParagraph,
    },
    {
      name: "a div of a page with a doctype",
      element: firstIn(parse(`<!doctype html>${page}`), "div", Element),
      lines: afterTheParagraph,
    },
    {
      name: "a div in the content of a template",
      element: inTheContent,
      lines: afterTheParagraph,
    },
    {
      name: "a div in the content of a template inside that content",
      element: firstIn(contentInside, "div", Element),
      lines: afterTheParagraph,
    },
    {
      name: "a div taken out of the content of a template",
      element: takenOut,
      lines: inTheParagraph,
    },
    { name: "a template", element: template, lines: inTheParagraph },
  ])
    await context.test(name, () => {
      assert.deepEqual(linesAfterASet(element, "<p>a<table></table>"), lines);
    });
});

function elementOfAPage(tag: string, html: string) {
  return firstIn(parse(`<body><${tag}>${html}</${tag}>`), tag, Element);
}

test("changing: A select and a noscript", async (context) => {
  for (const [tag, html, line] of [
    ["select", "<div>a</div><option>b", "<div>"],
    ["noscript", "<p>a</p>", "<p>"],
  ] as const)
    await context.test(tag, () => {
      const lines = linesAfterASet(elementOfAPage(tag, ""), html);
      assert.deepEqual(lines, linesInside(elementOfAPage(tag, html)));
      assert.ok(lines.includes(line));
    });
});

interface ReadNode {
  nodeType: PropertyKey;
  nodeName: string;
  namespaceURI?: string | null;
  childNodes: Iterable<ReadNode>;
  content?: ReadNode;
}

function namesInside(node: ReadNode) {
  const names = new Array<unknown>();
  const nodes = [node];
  for (const each of nodes) {
    names.push([each.nodeType, each.nodeName, each.namespaceURI]);
    nodes.push(...each.childNodes);
    if (each.nodeName === "TEMPLATE" && each.content !== undefined)
      nodes.push(each.content);
  }
  return names;
}

const pagesWithAContext = {
  div: "<div id=c></div>",
  p: "<p id=c>",
  table: "<table id=c></table>",
  tbody: "<table><tbody id=c></table>",
  tr: "<table><tr id=c></table>",
  td: "<table><tr><td id=c></table>",
  ul: "<ul id=c></ul>",
  pre: "<pre id=c></pre>",
  optgroup: "<select><optgroup id=c></select>",
  textarea: "<textarea id=c></textarea>",
  title: "<title id=c></title>",
  template: "<template id=c></template>",
  head: "<head id=c>",
  body: "<body id=c>",
  html: "<html id=c>",
  svg: "<svg id=c></svg>",
  "an element inside an svg": "<svg><g id=c></g></svg>",
  foreignObject: "<svg><foreignObject id=c></foreignObject></svg>",
  math: "<math id=c></math>",
};

const textsBesideJsdom = [
  "a",
  "a &amp; b &lt;c&gt; &nbsp;&copy &notit; &#x80;&#0;",
  "\r\n\na\rb",
  "<!--a--><p>b<!--c",
  "<p>a<p>b",
  "<p>a<table><tr><td>b</table>c",
  "<b>a<p>b</b>c</p>d",
  "<b><i>a</b>b</i>c",
  "<a href=1>a<a href=2>b</a>c",
  "<font color=red><p>a</font>b<p>c",
  "a</p>b</br>c</div></body></html>d",
  "<tr><td>a",
  "<td>a<td>b",
  "a<tr>b<td>c</td>d",
  "<table>a<tr>b<td>c</td>d</tr>e</table>f",
  "<caption>a<tr><td>b",
  "<colgroup><col></colgroup>a<thead><tr><th>b",
  "<li>a<li>b<ul><li>c</ul>d",
  "<dl><dt>a<dd>b<dt>c</dl>",
  "<button>a<button>b</button>c",
  "<form><input name=a></form><form><input name=b></form>",
  "<div a=1 a=2 B=3 c d='&amp;\"' e=f/>g</div>",
  "<div",
  "<div a='b",
  "<body class=a><p>b",
  "<html class=a><head class=b><title>c</title><body class=d>e",
  "<title>a<b>c</title>d",
  "<script>if (a < b && c) d('<p>')</script>e",
  "<style>a > b { }</style>c",
  "<textarea>\na<b>c</textarea>d",
  "<pre>\n\na</pre>",
  "<template>a<tr><td>b</template>c",
  "<svg viewbox='0 0 1 1'><lineargradient id=a /><path d=b></svg>c",
  "<svg><foreignobject><p>a</foreignobject><title><b>c</b></title></svg>",
  "<svg><p>a</svg>b",
  "<g><path/><circle></g><p>a</p><rect/>",
  "<math><mi>a<b>c</b></mi><mo><mglyph/></mo></math>",
  "<mi definitionurl=a>b</mi><mtext><p>c</mtext>",
  "<nobr>a<nobr>b</nobr>c",
  "<frameset><frame></frameset>a",
  "<my-item a=b><slot name=c></slot></my-item>",
  "\u00e9\ud55c\u{1f600}",
];

test("changing: The same texts beside jsdom", async (context) => {
  for (const [name, written] of Object.entries(pagesWithAContext))
    await context.test(name, () => {
      const page = `<!doctype html>${written}` as const;
      const ours = firstIn(parse(page), "#c", Element);
      const theirs = new JSDOM(page).window.document.querySelector("#c");
      assert.ok(theirs);
      for (const html of textsBesideJsdom) {
        ours.innerHTML = html;
        theirs.innerHTML = html;
        assert.equal(ours.innerHTML, theirs.innerHTML, html);
        assert.deepEqual(namesInside(ours), namesInside(theirs), html);
      }
    });
});

test("changing: A text without an element", () => {
  const division = firstIn(parse("<div><p>a</p></div>"), "div", Element);
  division.innerHTML = "";
  assert.equal(division.childNodes.length, 0);
  assert.deepEqual(linesAfterASet(division, "<!--a--><!doctype html>b"), [
    "<!-- a -->",
    '"b"',
  ]);
  division.innerHTML = "a\r\n\0b";
  assert.deepEqual(
    Array.from(division.childNodes, ({ nodeValue }) => nodeValue),
    ["a\nb"],
  );
});

test("changing: Elements nested deep in the text", () => {
  const depth = 2000;
  const written = `${"<div>".repeat(depth)}a${"</div>".repeat(depth)}`;
  const division = firstIn(parse("<div></div>"), "div", Element);
  division.innerHTML = written;
  assert.equal(division.querySelectorAll("div").length, depth);
  assert.equal(division.innerHTML, written);
  assert.equal(division.textContent, "a");
});
