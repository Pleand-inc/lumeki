import { JSDOM } from "jsdom";
import { type Node, parse } from "lumeki";
import { memoryOfTheParser } from "lumeki/src/parser";
import { type Asked, isAPage, pages } from "lumeki/test/costs-of-a-page";

const [, , library, ...asked] = process.argv;

type AnyNode = Node | globalThis.Node;

function pageWith(items: (typeof pages)[Asked]["items"]) {
  const list = Array.from({ length: items }, (_, place) => {
    const id = String(place);
    return `<li class="item" data-n="${id}"><a href="/items/${id}">Item ${id}</a></li>` as const;
  }).join("");
  return `<!doctype html><title>Items</title><ul>${list}</ul>` as const;
}

function documentOf(html: string) {
  return library === "jsdom" ? new JSDOM(html).window.document : parse(html);
}

function countOfTheNodes(root: AnyNode) {
  const nodes = [root];
  for (const node of nodes)
    for (const child of node.childNodes)
      if (child.nodeType > 0 && child.nodeName !== "") nodes.push(child);
  return nodes.length;
}

async function bytesInUse() {
  for (let time = 0; time < 3; time += 1) {
    await new Promise((done) => setTimeout(done, 5));
    globalThis.gc?.();
  }
  const { heapUsed, external } = process.memoryUsage();
  return heapUsed + external + memoryOfTheParser().buffer.byteLength;
}

async function costsOf(page: Asked) {
  const { items, times, areHeld } = pages[page];
  const html = pageWith(items);
  const nodes = countOfTheNodes(documentOf(html));
  const before = await bytesInUse();
  const held = new Array<unknown>();
  const started = process.cpuUsage();
  for (let time = 0; time < times; time += 1) {
    const document = documentOf(html);
    countOfTheNodes(document);
    if (areHeld) held.push(document);
  }
  const { user, system } = process.cpuUsage(started);
  const bytes = (await bytesInUse()) - before;
  return [
    nodes,
    (user + system) / 1000 / times,
    bytes / (held.length || 1),
  ].join(" ");
}

for (const page of asked) {
  if (!isAPage(page))
    throw new Error(
      `name one of these pages: ${Object.keys(pages).join(", ")}`,
    );
  console.log(await costsOf(page));
}
