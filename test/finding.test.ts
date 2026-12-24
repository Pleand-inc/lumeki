import assert from "node:assert/strict";
import { test } from "node:test";

import { array, assert as assertForAll, property } from "fast-check";
import { parse } from "lumeki";
import { attributesWhoseValueHasNoCase } from "lumeki/src/selectors/names";
import { answersOf, readTwice } from "lumeki/test/beside-jsdom";
import { pages, selectors } from "lumeki/test/random-pages-and-selectors";
import {
  selectorsThatAreHeld,
  selectorsThatFindNothing,
} from "lumeki/test/selectors-that-are-held";

const pageOfEachKind = `<!doctype html><title>t</title>
<main id="m" class="a b"><h1>x</h1>
<ul class="a"><li class="a b">1<ul><li>2<li data-n="B b-c">3</ul><li id="i">4<!--c--><li></ul>
<p></p><p> </p><p><!--c--></p><p>a<b>b</b><i>i</i><b>c</b></p>
<table><tr><td lang="en-US">1<td>2</table>
<svg viewBox="0 0 1 1"><title>s</title><linearGradient id="g"/></svg>
<form><input type="TEXT" name="n"><input type=checkbox checked><a href="/items/1">l</a><a href="https://a.b/">m</a></form>
</main>`;

function idsOf(elements: Iterable<{ id: string }>) {
  return Array.from(elements, ({ id }) => id);
}

function textsOf(elements: Iterable<{ textContent: string | null }>) {
  return Array.from(elements, ({ textContent }) => textContent);
}

test("finding: Each selector that is held", async (context) => {
  const read = readTwice(pageOfEachKind);
  for (const selector of selectorsThatAreHeld)
    await context.test(selector, () => {
      const { ours, theirs } = answersOf(read, selector);
      assert.deepEqual(ours, theirs);
      assert.ok(
        ours.some((found) => Array.isArray(found) && found.length > 0),
        "nothing on the page shows this selector",
      );
    });
  for (const selector of selectorsThatFindNothing)
    await context.test(selector, () => {
      const { ours, theirs } = answersOf(read, selector);
      assert.deepEqual(ours, theirs);
      assert.ok(ours.every((found) => found.length === 0));
    });
});

test("finding: Selectors and pages that nobody wrote down", async () => {
  await assertForAll(
    property(
      pages,
      array(selectors, { minLength: 4, maxLength: 4 }),
      (html, asked) => {
        const read = readTwice(html);
        for (const selector of asked) {
          const { ours, theirs } = answersOf(read, selector);
          assert.deepEqual(ours, theirs, selector);
        }
      },
    ),
    { numRuns: 100 },
  );
});

test("finding: An ancestor outside of the element that is asked", () => {
  const section = parse(
    "<main><section><p id=a></p><div><p id=b></p></div></section></main>",
  ).querySelector("section");
  assert.ok(section);
  assert.deepEqual(idsOf(section.querySelectorAll("main p")), ["a", "b"]);
  assert.deepEqual(idsOf(section.querySelectorAll(":scope > p")), ["a"]);
});

test("finding: The first of several", () => {
  const document = parse("<ul><li>1<li>2<li>3</ul>");
  assert.equal(document.querySelector("li")?.textContent, "1");
});

test("finding: Nothing found", () => {
  const document = parse("<p>a</p>");
  assert.equal(document.querySelector("table"), null);
  assert.equal(document.querySelectorAll("table").length, 0);
});

test("finding: The content of a template", () => {
  const document = parse("<template><p>a</p></template>");
  assert.equal(document.querySelector("p"), null);
});

test("finding: Case in names and values", () => {
  const document = parse(
    `<!doctype html><INPUT TYPE="TEXT" class="A" id="B" data-n="B"><svg id="s" viewBox="0 0 1 1"><linearGradient id="g"/></svg>`,
  );
  const found = (selector: string) =>
    idsOf(document.querySelectorAll(selector));
  assert.deepEqual(["Input", "[Type]", '[type="text"]'].map(found), [
    ["B"],
    ["B"],
    ["B"],
  ]);
  assert.deepEqual(["linearGradient", "svg[viewBox]"].map(found), [
    ["g"],
    ["s"],
  ]);
  assert.deepEqual(
    ['[data-n="b"]', ".a", "#b", "lineargradient", "svg[viewbox]"].flatMap(
      found,
    ),
    [],
  );
});

test("finding: Names of MathML", () => {
  const document = parse(
    "<!doctype html><math><mi id=i definitionurl=a>x</mi></math>",
  );
  const found = (selector: string) =>
    idsOf(document.querySelectorAll(selector));
  assert.deepEqual(["mi", "[definitionURL]"].map(found), [["i"], ["i"]]);
  assert.deepEqual(["MI", "[definitionurl]"].flatMap(found), []);
});

test("finding: Each attribute whose value has no case", async (context) => {
  assert.equal(attributesWhoseValueHasNoCase.size, 46);
  for (const name of attributesWhoseValueHasNoCase)
    await context.test(name, () => {
      const document = parse(`<!doctype html><p ${name}="A"></p>`);
      assert.ok(document.querySelector(`[${name}="a"]`));
    });
});

test("finding: A page without a doctype", () => {
  const document = parse('<p class="A" id="B">');
  const paragraph = document.querySelector("p");
  assert.ok(paragraph);
  assert.equal(document.querySelector(".a"), paragraph);
  assert.equal(document.querySelector("#b"), paragraph);
  assert.equal(document.getElementsByClassName("a")[0], paragraph);
  assert.equal(document.querySelector('[class="a"]'), null);
});

test("finding: The element, one around it and none", () => {
  const link = parse(
    "<ul id=outer><li id=far><ul><li id=near><a id=link></a></ul></ul>",
  ).querySelector("a");
  assert.ok(link);
  assert.equal(link.closest("a"), link);
  assert.equal(link.closest("li")?.id, "near");
  assert.equal(link.closest("table"), null);
  assert.equal(link.matches("li > a"), true);
  assert.equal(link.matches("ul > a"), false);
});

test("finding: Two elements with one id", () => {
  const document = parse('<p id="a:1">1</p><p id="a:1">2</p>');
  assert.equal(document.getElementById("a:1")?.textContent, "1");
  assert.equal(document.getElementById("a"), null);
});

test("finding: A tag in another case, and each tag", () => {
  const { body } = parse("<p>0</p><ul><li>1</li><li>2</li></ul>");
  assert.ok(body);
  assert.deepEqual(textsOf(body.getElementsByTagName("LI")), ["1", "2"]);
  assert.deepEqual(
    Array.from(body.getElementsByTagName("*"), ({ tagName }) => tagName),
    ["P", "UL", "LI", "LI"],
  );
});

test("finding: Several classes", () => {
  const document = parse(
    '<p class="a">1<p class="b a">2<p class="b">3<p class="a c b">4',
  );
  assert.deepEqual(textsOf(document.getElementsByClassName("a b")), ["2", "4"]);
});

test("finding: Selectors that no browser takes", async (context) => {
  const document = parse("<p>a</p>");
  for (const selector of [
    "",
    "p >",
    "p,",
    "[a!=b]",
    "[a=b c]",
    ":not(",
    ":contains(a)",
    ":first",
    "p:nth-child()",
    ":not(:unknown)",
  ])
    await context.test(JSON.stringify(selector), () => {
      assert.throws(
        () => document.querySelectorAll(selector),
        (error) =>
          error instanceof DOMException &&
          error.name === "SyntaxError" &&
          error.message.includes(`"${selector}"`),
      );
    });
});

test("finding: An unknown part inside a list that forgives", () => {
  const document = parse("<h1>0</h1><p>1<p>2");
  for (const selector of [":is(:unknown, p)", ":where(:unknown, p)"])
    assert.deepEqual(textsOf(document.querySelectorAll(selector)), ["1", "2"]);
});
