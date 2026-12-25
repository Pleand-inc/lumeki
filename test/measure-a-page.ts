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
  worksOn,
} from "lumeki/test/works-on-a-page";

const [, , library, ...asked] = process.argv;

function pageWith(items: (typeof pages)[Asked]["items"]) {
  if (items === 0) return "";
  const list = Array.from({ length: items }, (_, place) => {
    const id = String(place);
    return `<li class="item" data-n="${id}"><a href="/items/${id}">Item ${id}</a></li>` as const;
  }).join("");
  return `<!doctype html><title>Items</title><ul>${list}</ul>` as const;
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

class MeasuredLibrary<Each extends ElementToChange<Each>> {
  readonly #documentOf: (html: string) => DocumentToChange<Each>;

  constructor(documentOf: (html: string) => DocumentToChange<Each>) {
    this.#documentOf = documentOf;
  }

  #answerOf(html: string, page: Asked) {
    const document = this.#documentOf(html);
    const answer = worksOn(document)[pages[page].work]();
    const body = createHash("sha256")
      .update(document.body.innerHTML)
      .digest("hex");
    return { answer, body };
  }

  async measure(page: Asked) {
    const { items, times, areHeld, isParsingCounted, work } = pages[page];
    const html = pageWith(items);
    const answers = this.#answerOf(html, page);
    const before = await bytesInUse();
    const parsed = isParsingCounted
      ? []
      : Array.from({ length: times }, () => this.#documentOf(html));
    await collectGarbage();
    const held = new Array<unknown>();
    const started = process.cpuUsage();
    for (let time = 0; time < times; time += 1) {
      const document = parsed.at(time) ?? this.#documentOf(html);
      worksOn(document)[work]();
      if (areHeld) held.push(document);
    }
    const { user, system } = process.cpuUsage(started);
    const bytes = (await bytesInUse()) - before;
    return {
      ...answers,
      costs: {
        milliseconds: (user + system) / 1000 / times,
        bytes: bytes / (held.length || 1),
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
