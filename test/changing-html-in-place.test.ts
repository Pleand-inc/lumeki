import assert from "node:assert/strict";
import { test } from "node:test";

import {
  HTMLFormElement,
  HTMLInputElement,
  HTMLSelectElement,
  HTMLTemplateElement,
  parse,
} from "lumeki";
import { Element } from "lumeki/src/nodes/element";
import {
  assertAFullParserFailsAndStartsAnew,
  textAtWhichAFullParserFails,
} from "lumeki/test/failures-of-the-parser";
import { firstIn } from "lumeki/test/fields";
import { contentOf } from "lumeki/test/holders";
import { assertRunsAndLoadsNothing } from "lumeki/test/runs-and-loads-nothing";

const html = "http://www.w3.org/1999/xhtml";
const svg = "http://www.w3.org/2000/svg";

test("changing: The children of before and the new ones", () => {
  const document = parse(
    '<div><p class="k"><em>e</em></p><template><p>t</p></template></div>',
  );
  const division = firstIn(document, "div", Element);
  const paragraph = firstIn(document, "p", Element);
  const template = firstIn(document, "template", Element);
  division.innerHTML = '<b id="x">a</b>c';
  const [bold, text] = division.childNodes;
  assert.equal(division.childNodes.length, 2);
  assert.equal(bold, document.querySelector("#x"));
  assert.equal(bold.nodeName, "B");
  assert.equal(text.nodeValue, "c");
  assert.equal(document.querySelector("p"), null);
  assert.equal(paragraph.parentNode, null);
  assert.equal(paragraph.outerHTML, '<p class="k"><em>e</em></p>');
  assert.equal(template.parentNode, null);
  assert.equal(contentOf(template)?.firstElementChild?.outerHTML, "<p>t</p>");
  division.appendChild(paragraph);
  assert.equal(document.querySelector("p"), paragraph);
});

test("changing: The first change of a page", () => {
  const document = parse("<p>a</p><div>b</div>");
  const { body } = document;
  const paragraph = firstIn(document, "p", Element);
  firstIn(document, "div", Element).innerHTML = "<i>c</i>";
  assert.equal(document.body, body);
  assert.equal(document.querySelector("p"), paragraph);
  assert.equal(body.innerHTML, "<p>a</p><div><i>c</i></div>");
});

test("changing: An element that stands in no document", () => {
  const document = parse("");
  const division = document.createElement("div");
  const drawing = document.createElementNS(svg, "svg");
  division.innerHTML = "<p>a</p>";
  drawing.innerHTML = "<circle/>";
  assert.deepEqual(
    [division, drawing].map(({ firstElementChild, parentNode }) => [
      firstElementChild?.localName,
      firstElementChild?.namespaceURI,
      parentNode,
    ]),
    [
      ["p", html, null],
      ["circle", svg, null],
    ],
  );
});

test("changing: A template", () => {
  const document = parse("<template>old</template>");
  for (const template of [
    firstIn(document, "template", HTMLTemplateElement),
    document.createElement("template"),
  ]) {
    const { content } = template;
    assert.ok(content);
    const bold = template.appendChild(document.createElement("b"));
    template.innerHTML = "<p>a</p>";
    assert.equal(template.content, content);
    assert.deepEqual(
      Array.from(content.childNodes, ({ nodeName, textContent }) => [
        nodeName,
        textContent,
      ]),
      [["P", "a"]],
    );
    assert.deepEqual(Array.from(template.childNodes), [bold]);
    assert.equal(template.innerHTML, "<p>a</p>");
  }
});

test("changing: The html of a page", () => {
  const document = parse("<title>old</title><p>old");
  const { documentElement, head, body } = document;
  documentElement.innerHTML = "<title>t</title><p>a";
  assert.equal(
    documentElement.outerHTML,
    "<html><head><title>t</title></head><body><p>a</p></body></html>",
  );
  assert.deepEqual(Array.from(documentElement.childNodes), [
    document.head,
    document.body,
  ]);
  assert.notEqual(document.head, head);
  assert.notEqual(document.body, body);
  assert.equal(document.title, "t");
});

test("changing: A text that holds the tag of the element", () => {
  const document = parse('<body title="t"><p>old');
  const { documentElement, body } = document;
  body.innerHTML = '<body class="b" id="c">a';
  assert.equal(body.outerHTML, '<body title="t">a</body>');
  documentElement.innerHTML = '<html lang="ko"><body class="b">a';
  assert.equal(
    documentElement.outerHTML,
    '<html><head></head><body class="b">a</body></html>',
  );
});

test("changing: Fields of the new content and of the old", () => {
  const document = parse('<form><input value="old"></form>');
  const form = firstIn(document, "form", HTMLFormElement);
  const old = firstIn(form, "input", HTMLInputElement);
  old.value = "set by the test";
  form.innerHTML =
    '<input value="a"><input type="checkbox" checked><select><option>1<option selected>2</select>';
  const text = firstIn(form, "input", HTMLInputElement);
  const checkbox = firstIn(form, "[type=checkbox]", HTMLInputElement);
  const select = firstIn(form, "select", HTMLSelectElement);
  assert.equal(text.value, "a");
  assert.equal(checkbox.checked, true);
  assert.equal(select.value, "2");
  assert.deepEqual(Array.from(form.elements), [text, checkbox, select]);
  assert.equal(old.value, "set by the test");
});

function divisionWithAParagraph() {
  const document = parse("<div><p>a</p></div>");
  return {
    division: firstIn(document, "div", Element),
    paragraph: firstIn(document, "p", Element),
  };
}

test("changing: The HTML inside set to a value that is no text", () => {
  for (const [value, data] of [
    [null, []],
    [3, ["3"]],
    [undefined, ["undefined"]],
  ] as const) {
    const { division } = divisionWithAParagraph();
    assert.ok(Reflect.set(division, "innerHTML", value));
    assert.deepEqual(
      Array.from(division.childNodes, ({ nodeValue }) => nodeValue),
      data,
    );
  }
});

test("changing: The HTML inside set to a value of which JavaScript makes no text", () => {
  const { division, paragraph } = divisionWithAParagraph();
  for (const value of [{ __proto__: null }, Symbol("a")]) {
    assert.throws(() => Reflect.set(division, "innerHTML", value), TypeError);
    assert.deepEqual(Array.from(division.childNodes), [paragraph]);
    assert.equal(division.innerHTML, "<p>a</p>");
  }
});

test("changing: A value that moves the element while it is made a text", () => {
  const document = parse("<div></div><form></form>");
  const division = firstIn(document, "div", Element);
  const value = {
    toString: () => {
      firstIn(document, "form", Element).appendChild(division);
      return '<form><input name="a"></form>';
    },
  };
  assert.ok(Reflect.set(division, "innerHTML", value));
  assert.equal(division.innerHTML, '<input name="a">');
});

test("changing: A set at which the parser fails", () => {
  const { division, paragraph } = divisionWithAParagraph();
  assertAFullParserFailsAndStartsAnew(() => {
    division.innerHTML = textAtWhichAFullParserFails;
  });
  assert.deepEqual(Array.from(division.childNodes), [paragraph]);
  assert.equal(division.innerHTML, "<p>a</p>");
  division.innerHTML = "<b>a</b>";
  assert.equal(division.innerHTML, "<b>a</b>");
  assert.equal(parse("<p>after</p>").body.innerHTML, "<p>after</p>");
});

test("changing: A text that would run and load", async (context) => {
  const { body } = parse("");
  await assertRunsAndLoadsNothing(context, (at) => {
    body.innerHTML = `<script>globalThis.setByAScript = true</script>
      <img src="data:,x" onerror="globalThis.setByAHandler = true">
      <link rel="stylesheet" href="${at}/style.css">`;
  });
  assert.equal(body.children.length, 3);
});
