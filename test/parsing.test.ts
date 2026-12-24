import assert from "node:assert/strict";
import { createServer } from "node:http";
import { test } from "node:test";

import { parse } from "lumeki";
import { memoryOfTheParser } from "lumeki/src/parser";
import { casesOfWholeDocuments } from "lumeki/test/cases-of-html5lib";
import { contentOf } from "lumeki/test/holders";
import { treeAsHtml5libWritesIt } from "lumeki/test/tree-as-html5lib-writes-it";

const casesThatTheParserFails = new Set([
  "tests20.dat 55",
  "tests20.dat 56",
  "tests20.dat 57",
  "tests20.dat 58",
  "webkit02.dat 45",
  "webkit02.dat 46",
]);

test("parsing: The cases of html5lib-tests", async (context) => {
  const cases = casesOfWholeDocuments();
  assert.equal(cases.length, 1575);
  for (const { name, html, tree } of cases)
    await context.test(name, () => {
      const got = treeAsHtml5libWritesIt(parse(html));
      if (casesThatTheParserFails.has(name)) assert.notEqual(got, tree);
      else assert.equal(got, tree);
    });
});

test("parsing: Tags that the page leaves out", () => {
  const document = parse("<title>t</title><p>a<p>b");
  assert.equal(
    document.documentElement?.outerHTML,
    "<html><head><title>t</title></head><body><p>a</p><p>b</p></body></html>",
  );
});

test("parsing: The content for a browser without scripts", () => {
  const document = parse("<body><noscript><p>a</p></noscript>");
  assert.equal(document.querySelector("noscript p")?.textContent, "a");
});

test("parsing: A second body", () => {
  const document = parse('<body class="a"><body class="b" id="c">');
  assert.equal(document.querySelectorAll("body").length, 1);
  assert.equal(document.body?.className, "a");
  assert.equal(document.body?.id, "c");
});

test("parsing: An empty text", () => {
  assert.equal(
    parse("").documentElement?.outerHTML,
    "<html><head></head><body></body></html>",
  );
});

test("parsing: Elements nested deep", () => {
  const depth = 2000;
  const written = `${"<div>".repeat(depth)}a${"</div>".repeat(depth)}`;
  const document = parse(written);
  assert.equal(document.querySelectorAll("div").length, depth);
  assert.equal(document.body?.innerHTML, written);
  assert.equal(document.body?.textContent, "a");
});

test("parsing: A value that is no text", async (context) => {
  for (const value of [Promise.resolve("<p>"), undefined, Buffer.from("<p>")])
    await context.test(Object.prototype.toString.call(value), () => {
      assert.throws(() => Reflect.apply(parse, undefined, [value]), {
        name: "TypeError",
        message: /^parse takes a text/u,
      });
    });
});

test("parsing: A page that would run and load", async (context) => {
  const asked = new Array<string | undefined>();
  const server = createServer(({ url }, response) => {
    asked.push(url);
    response.end();
  });
  context.after(() => server.close());
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const address = server.address();
  assert.ok(address !== null && typeof address === "object");
  const at = `http://127.0.0.1:${String(address.port)}` as const;
  const written = (["log", "info", "warn", "error", "debug"] as const).map(
    (name) => context.mock.method(console, name, () => undefined),
  );

  parse(`<style>p { color: }} @</style>
    <link rel="stylesheet" href="${at}/style.css">
    <script>globalThis.setByAScript = true</script>
    <script src="${at}/script.js"></script>
    <img src="${at}/picture.png" onerror="globalThis.setByAHandler = true">
    <img src="data:,x" onerror="globalThis.setByAHandler = true">
    <iframe src="${at}/frame"></iframe>`);
  await new Promise((done) => setTimeout(done, 200));

  assert.equal(Reflect.get(globalThis, "setByAScript"), undefined);
  assert.equal(Reflect.get(globalThis, "setByAHandler"), undefined);
  assert.deepEqual(asked, []);
  assert.deepEqual(
    written.map(({ mock }) => mock.callCount()),
    [0, 0, 0, 0, 0],
  );
});

test("parsing: A template that declares a shadow root", () => {
  const division = parse(
    '<div><template shadowrootmode="open"><p>a</p></template>b</div>',
  ).querySelector("div");
  const template = division?.firstElementChild;
  assert.equal(template?.localName, "template");
  assert.equal(contentOf(template)?.firstElementChild?.outerHTML, "<p>a</p>");
  assert.equal(division?.shadowRoot, null);
});

test("parsing: Characters of several lengths", () => {
  const [first, second] = parse(
    '<p title="가 😀 &amp; &#x41;">나😀 &amp; é</p><p>끝</p>',
  ).querySelectorAll("p");
  assert.equal(first.getAttribute("title"), "가 😀 & A");
  assert.equal(first.textContent, "나😀 & é");
  assert.equal(second.textContent, "끝");
});

test("parsing: Line ends", () => {
  const paragraph = parse('<p title="a\r\nb\rc">a\r\nb\rc</p>').querySelector(
    "p",
  );
  assert.equal(paragraph?.getAttribute("title"), "a\nb\nc");
  assert.equal(paragraph?.textContent, "a\nb\nc");
});

function makeTheMemoryOfTheParserFull() {
  const bytesOfAPage = 65_536;
  const mostPages = 65_536;
  const memory = memoryOfTheParser();
  memory.grow(mostPages - memory.buffer.byteLength / bytesOfAPage);
}

test("parsing: A page after a failure", () => {
  const before = parse("<p>before</p>");
  makeTheMemoryOfTheParserFull();
  assert.throws(() => parse(`<p>${"a".repeat(4_000_000)}</p>`), {
    name: "Error",
    message: /the parser of lumeki failed/u,
  });
  assert.equal(parse("<p>after</p>").querySelector("p")?.textContent, "after");
  assert.equal(before.querySelector("p")?.textContent, "before");
});
