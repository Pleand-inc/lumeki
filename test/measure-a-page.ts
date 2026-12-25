import { createHash } from "node:crypto";

import { JSDOM } from "jsdom";
import { parse } from "lumeki";
import { memoryOfTheParser } from "lumeki/src/parser";
import {
  type Asked,
  isAPage,
  type Measured,
  pages,
} from "lumeki/test/costs-of-a-page";
import {
  type DocumentToChange,
  type ElementToChange,
  htmlOfItems,
  worksOn,
} from "lumeki/test/works-on-a-page";

const [, , library, ...asked] = process.argv;

function pageWith(items: (typeof pages)[Asked]["items"]) {
  if (items === 0) return "";
  return `<!doctype html><title>Items</title><ul>${htmlOfItems(items)}</ul>` as const;
}

async function collectGarbage() {
  for (let time = 0; time < 3; time += 1) {
    await new Promise((done) => setTimeout(done, 5));
    globalThis.gc?.();
  }
}

async function bytesInUse() {
  await collectGarbage();
  const { heapUsed, external } = process.memoryUsage();
  return heapUsed + external + memoryOfTheParser().buffer.byteLength;
}

const bytesAtTheStart = await bytesInUse();

class MeasuredLibrary<Each extends ElementToChange<Each>> {
  readonly #documentOf: (html: string) => DocumentToChange<Each>;

  constructor(documentOf: (html: string) => DocumentToChange<Each>) {
    this.#documentOf = documentOf;
  }

  #makerOf(page: Asked) {
    const { items, isChangedBefore } = pages[page];
    const html = pageWith(items);
    return () => {
      const document = this.#documentOf(html);
      if (isChangedBefore)
        document.body.appendChild(document.createElement("p"));
      return document;
    };
  }

  #answerOf(page: Asked) {
    const document = this.#makerOf(page)();
    const answer = worksOn(document)[pages[page].work]();
    const body = createHash("sha256")
      .update(document.body.innerHTML)
      .digest("hex");
    return { answer, body };
  }

  async measure(page: Asked) {
    const { times, held: wanted, isParsingCounted, work } = pages[page];
    const answers = this.#answerOf(page);
    const makeADocument = this.#makerOf(page);
    const before = await bytesInUse();
    const parsed = isParsingCounted
      ? []
      : Array.from({ length: times }, makeADocument);
    await collectGarbage();
    const held = new Array<unknown>();
    const started = process.cpuUsage();
    for (let time = 0; time < times; time += 1) {
      const document = parsed.at(time) ?? makeADocument();
      const answer = worksOn(document)[work]();
      if (wanted === "the document") held.push(document);
      if (wanted === "the answer") held.push(answer);
    }
    const { user, system } = process.cpuUsage(started);
    const after = await bytesInUse();
    return {
      ...answers,
      costs: {
        milliseconds: (user + system) / 1000 / times,
        bytes: (after - before) / (held.length || 1),
        bytesSinceTheStart: after - bytesAtTheStart,
      },
    } satisfies Measured;
  }
}

const measured =
  library === "jsdom"
    ? new MeasuredLibrary((html) => new JSDOM(html).window.document)
    : new MeasuredLibrary(parse);

for (const page of asked) {
  if (!isAPage(page))
    throw new Error(
      `name one of these pages: ${Object.keys(pages).join(", ")}`,
    );
  console.log(JSON.stringify(await measured.measure(page)));
}
