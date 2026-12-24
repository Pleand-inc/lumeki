import { NodesOfAPage } from "lumeki/src/nodes/nodes-of-a-page";
import { Page } from "lumeki/src/page";
import { numbersOf } from "lumeki/src/parser";

function kindOfValue(value: unknown) {
  return Object.prototype.toString.call(value).slice("[object ".length, -1);
}

export function parse(html: string) {
  if (typeof html !== "string")
    throw new TypeError(
      `parse takes a text, and it was given a value of the kind ${kindOfValue(html)}`,
    );
  return new NodesOfAPage(new Page(numbersOf(html))).document;
}
