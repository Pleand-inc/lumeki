import { NodesOfAPage } from "lumeki/src/nodes/nodes-of-a-page";
import { PageOfATable } from "lumeki/src/page-of-a-table";
import { numbersOf } from "lumeki/src/parser";

function kindOfValue(value: unknown) {
  return Object.prototype.toString.call(value).slice("[object ".length, -1);
}

export function parse(html: string) {
  if (typeof html !== "string")
    throw new TypeError(
      `parse takes a text, and it was given a value of the kind ${kindOfValue(html)}`,
    );
  return new NodesOfAPage(new PageOfATable(numbersOf(html))).document;
}
