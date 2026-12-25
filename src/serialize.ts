import type { Row } from "lumeki/src/numbers";
import type { Page } from "lumeki/src/page";

const elementsWithoutAnEnd = new Set([
  "area",
  "base",
  "basefont",
  "bgsound",
  "br",
  "col",
  "embed",
  "frame",
  "hr",
  "img",
  "input",
  "keygen",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

const elementsWhoseTextIsRaw = new Set([
  "iframe",
  "noembed",
  "noframes",
  "plaintext",
  "script",
  "style",
  "xmp",
]);

const written = new Map([
  ["&", "&amp;"],
  ["\u{a0}", "&nbsp;"],
  ["<", "&lt;"],
  [">", "&gt;"],
  ['"', "&quot;"],
]);

function escapedText(text: string) {
  return text.replace(/[&\u{a0}<>]/gu, (found) => written.get(found) ?? found);
}

function escapedValue(value: string) {
  return value.replace(
    /[&\u{a0}<>"]/gu,
    (found) => written.get(found) ?? found,
  );
}

function isOneOf(names: Set<string>, page: Page, element: Row) {
  return page.kindOf(element) === "html" && names.has(page.nameOf(element));
}

export type OrderOfTheAttributes = "of the page" | "of their names";

export class Serializer {
  readonly #page: Page;
  readonly #order: OrderOfTheAttributes;

  constructor(page: Page, order: OrderOfTheAttributes) {
    this.#page = page;
    this.#order = order;
  }

  htmlOf(row: Row) {
    const page = this.#page;
    if (page.isElement(row))
      return `${this.#beginOf(row)}${this.htmlInside(row)}${this.#endOf(row)}` satisfies string;
    const kind = page.kindOf(row);
    return kind === "document" || kind === "fragment"
      ? this.htmlInside(row)
      : this.#withoutChildren(row);
  }

  htmlInside(around: Row) {
    const page = this.#page;
    const pieces = new Array<string>();
    const open = new Array<Row>();
    let row = this.#firstWrittenInside(around);
    while (row !== undefined || open.length > 0) {
      if (row === undefined) {
        const closed = open.pop();
        if (closed === undefined) break;
        pieces.push(this.#endOf(closed));
        row = page.nextOf(closed);
      } else if (page.isElement(row)) {
        pieces.push(this.#beginOf(row));
        open.push(row);
        row = this.#firstWrittenInside(row);
      } else {
        pieces.push(this.#withoutChildren(row));
        row = page.nextOf(row);
      }
    }
    return pieces.join("");
  }

  #firstWrittenInside(around: Row) {
    const page = this.#page;
    return isOneOf(elementsWithoutAnEnd, page, around)
      ? undefined
      : page.firstChildOf(page.contentOf(around) ?? around);
  }

  #beginOf(element: Row) {
    const attributes = this.#page.attributesOf(element);
    const inOrder =
      this.#order === "of the page"
        ? attributes
        : attributes.toSorted((one, other) => (one.name < other.name ? -1 : 1));
    return `<${this.#page.nameOf(element)}${inOrder
      .map(
        ({ name, value }) =>
          ` ${name}="${escapedValue(value)}"` satisfies string,
      )
      .join("")}>` satisfies string;
  }

  #endOf(element: Row) {
    return isOneOf(elementsWithoutAnEnd, this.#page, element)
      ? ""
      : (`</${this.#page.nameOf(element)}>` satisfies string);
  }

  #withoutChildren(row: Row) {
    const page = this.#page;
    const kind = page.kindOf(row);
    if (kind === "comment")
      return `<!--${page.characterDataOf(row)}-->` satisfies string;
    if (kind === "doctype")
      return `<!DOCTYPE ${page.nameOf(row)}>` satisfies string;
    if (kind !== "text") return "";
    const text = page.characterDataOf(row);
    const parent = page.parentOf(row);
    return parent !== undefined && isOneOf(elementsWhoseTextIsRaw, page, parent)
      ? text
      : escapedText(text);
  }
}
