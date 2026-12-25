import assert from "node:assert/strict";
import { test } from "node:test";

import { sample } from "fast-check";
import type { Document, Element, Node } from "lumeki";
import { answersOf, readTwice } from "lumeki/test/beside-jsdom";
import { ChangedPage } from "lumeki/test/changed-page";
import { called } from "lumeki/test/fields";
import { changes } from "lumeki/test/random-changes";
import { answersFor, everyNodeIn, relationsIn } from "lumeki/test/relations";
import { selectorsThatAreHeld } from "lumeki/test/selectors-that-are-held";

const page = `<!doctype html><!--0--><html><head><title>t</title></head><body><main id="i" class="a b">a<p lang="en">b<i>c</i><!--d--></p><ul><li class="a">1<li>2<ul><li>3</ul></ul><template><b>e</b>f</template><svg viewBox="0 0 1 1"><title>s</title><linearGradient/></svg><select><option>1<option selected>2</select><p></p></main></body></html>`;

const seeds = [1, 2, 3];

function answersThatRead(document: Document | globalThis.Document) {
  const elements = Array.from<Element | globalThis.Element>(
    document.querySelectorAll("*"),
  );
  const placesOf = (found: Iterable<unknown>) =>
    Array.from<unknown, unknown>(found, (each) =>
      elements.findIndex((element) => element === each),
    );
  return {
    title: document.title,
    elements: elements.map((element) => ({
      textContent: element.textContent,
      innerHTML: element.innerHTML,
      attributes: Array.from<{ name: string; value: string }, unknown>(
        element.attributes,
        ({ name, value }) => [name, value],
      ),
    })),
    ids: ["a", "i", "a b"].map((id) => placesOf([document.getElementById(id)])),
    tags: ["*", "li", "P", "template", "title"].map((name) =>
      placesOf(document.getElementsByTagName(name)),
    ),
    classes: ["a", "a b", "x"].map((name) =>
      placesOf(document.getElementsByClassName(name)),
    ),
  };
}

test("an empty text and one name in two namespaces are selected as by jsdom", () => {
  const read = readTwice("<p></p><main></main>");
  for (const document of [read.ours, read.theirs]) {
    const [paragraph, main] = document.body.children;
    called(paragraph, "append", [""]);
    const elements = [
      "http://www.w3.org/1999/xhtml",
      "http://www.w3.org/2000/svg",
    ].map((namespace) => called(document, "createElementNS", [namespace, "b"]));
    called(main, "append", elements);
  }
  assert.equal(read.ours.querySelectorAll("p:empty").length, 1);
  assert.equal(read.ours.querySelectorAll("b:only-of-type").length, 2);
  for (const selector of ["p:empty", "b:first-of-type", "b:only-of-type"]) {
    const answers = answersOf(read, selector);
    assert.deepEqual(answers.ours, answers.theirs, selector);
  }
});

test("changing: A page after many changes", async (context) => {
  for (const seed of seeds)
    await context.test(`seed ${String(seed)}`, async () => {
      const read = readTwice(page);
      const { ours, theirs } = read;
      const ourPage = new ChangedPage(ours);
      const theirPage = new ChangedPage(theirs);
      const [made] = await sample(changes, { seed, numRuns: 1 });
      assert.equal(made.length, 500);
      for (const [place, change] of made.entries())
        assert.deepEqual(
          ourPage.outcomeOf(change),
          theirPage.outcomeOf(change),
          `change ${String(place)}: ${JSON.stringify(change)}`,
        );

      assert.deepEqual(relationsIn(ours), relationsIn(theirs));
      assert.deepEqual(answersThatRead(ours), answersThatRead(theirs));
      const nodesOfOurs = everyNodeIn<Node>(ours);
      const nodesOfTheirs = everyNodeIn<globalThis.Node>(theirs);
      assert.ok(nodesOfOurs.length > 40, String(nodesOfOurs.length));
      assert.deepEqual(answersFor(nodesOfOurs), answersFor(nodesOfTheirs));
      for (const selector of selectorsThatAreHeld) {
        const answers = answersOf(read, selector);
        assert.deepEqual(answers.ours, answers.theirs, selector);
      }
    });
});
