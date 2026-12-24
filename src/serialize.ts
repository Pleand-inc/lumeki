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
    const pieces = new Array<string>();
    this.#writeInside(around, pieces);
    return pieces.join("");
  }

  #writeInside(around: Row, pieces: string[]) {
    const page = this.#page;
    const open = new Array<Row>();
    const closeUntil = (holds: (last: Row) => boolean) => {
      for (
        let last = open.at(-1);
        last !== undefined && !holds(last);
        last = open.at(-1)
      ) {
        pieces.push(this.#endOf(last));
        open.pop();
      }
    };
    this.#writeContentOfATemplate(around, pieces);
    for (const row of page.rowsInside(around, () => true)) {
      closeUntil((last) => page.isInside(row, last));
      if (page.isElement(row)) {
        pieces.push(this.#beginOf(row));
        this.#writeContentOfATemplate(row, pieces);
        open.push(row);
      } else pieces.push(this.#withoutChildren(row));
    }
    closeUntil(() => false);
  }

  #writeContentOfATemplate(row: Row, pieces: string[]) {
    const content = this.#page.contentOf(row);
    if (content !== undefined) this.#writeInside(content, pieces);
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
