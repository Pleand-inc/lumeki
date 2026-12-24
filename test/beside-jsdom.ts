import assert from "node:assert/strict";

import { JSDOM } from "jsdom";
import { parse } from "lumeki";

interface Holder<Found> {
  querySelectorAll: (selector: string) => Iterable<Found>;
}

interface FoundElement extends Holder<FoundElement> {
  nodeName: string;
}

export function readTwice(html: string) {
  const ours = parse(html);
  const theirs = new JSDOM(html).window.document;
  assert.equal(
    ours.querySelectorAll("*").length,
    theirs.querySelectorAll("*").length,
  );
  return { ours, theirs };
}

function foundBy(find: () => Iterable<unknown>) {
  try {
    return Array.from(find());
  } catch (error) {
    return error instanceof Error || error instanceof DOMException
      ? error.name
      : "an unknown failure";
  }
}

function answersFrom(document: Holder<FoundElement>, selector: string) {
  const elements = Array.from(document.querySelectorAll("*"));
  const names = new Map<unknown, string>(
    elements.map((element, place) => [
      element,
      `${String(place)} ${element.nodeName}`,
    ]),
  );
  return [document, ...elements].map((asked) => {
    const found = foundBy(() => asked.querySelectorAll(selector));
    return typeof found === "string"
      ? found
      : found.map((element) => names.get(element) ?? "an unknown element");
  });
}

export function answersOf(
  { ours, theirs }: ReturnType<typeof readTwice>,
  selector: string,
) {
  return {
    ours: answersFrom(ours, selector),
    theirs: answersFrom(theirs, selector),
  };
}
