import type { StateOfAField } from "lumeki/src/forms/state";
import type { Node } from "lumeki/src/nodes/node";
import { numberIn, type Row } from "lumeki/src/numbers";
import type { KindOfARow } from "lumeki/src/page";
import type { PageOfATable } from "lumeki/src/page-of-a-table";

export class LinkedNode {
  readonly kind: KindOfARow;
  text: string;
  words: string[] | undefined;
  parent: LinkedNode | undefined = undefined;
  previous: LinkedNode | undefined = undefined;
  next: LinkedNode | undefined = undefined;
  first: LinkedNode | undefined = undefined;
  last: LinkedNode | undefined = undefined;
  contentOrTemplate: LinkedNode | undefined = undefined;
  node: Node | undefined = undefined;
  field: StateOfAField | undefined = undefined;

  constructor(kind: KindOfARow, text: string, words?: string[]) {
    this.kind = kind;
    this.text = text;
    this.words = words;
  }

  takeOut() {
    const { parent, previous, next } = this;
    if (parent === undefined) return;
    if (previous === undefined) parent.first = next;
    else previous.next = next;
    if (next === undefined) parent.last = previous;
    else next.previous = previous;
    this.parent = undefined;
    this.previous = undefined;
    this.next = undefined;
  }

  putInto(parent: LinkedNode, next: LinkedNode | undefined) {
    this.takeOut();
    const previous = next === undefined ? parent.last : next.previous;
    this.parent = parent;
    this.previous = previous;
    this.next = next;
    if (previous === undefined) parent.first = this;
    else previous.next = this;
    if (next === undefined) parent.last = this;
    else next.previous = this;
  }
}

export function isLinked(row: Row): row is LinkedNode {
  return typeof row === "object";
}

export function linkedIn(row: Row) {
  if (!isLinked(row)) throw new TypeError("not a linked node");
  return row;
}

export function joinTheContent(template: LinkedNode, fragment: LinkedNode) {
  template.contentOrTemplate = fragment;
  fragment.contentOrTemplate = template;
}

function linkedNodeOf(page: PageOfATable, row: Row) {
  const kind = page.kindOf(row);
  switch (kind) {
    case "html":
    case "svg":
    case "mathml": {
      const words = page.wordsOfTheAttributes(row);
      return new LinkedNode(
        kind,
        page.nameOf(row),
        words.length === 0 ? undefined : words,
      );
    }
    case "text":
    case "comment":
      return new LinkedNode(kind, page.characterDataOf(row));
    case "doctype":
      return new LinkedNode(kind, page.nameOf(row), [
        page.publicIdOf(row),
        page.systemIdOf(row),
      ]);
    default:
      return new LinkedNode(kind, "");
  }
}

export type LinkedNodeOf = ReturnType<typeof linkedNodesOf>;

export function linkedNodesOf(page: PageOfATable) {
  const rows = page.everyRow;
  const nodes = rows.map((row) => linkedNodeOf(page, row));
  const nodeOf = (row: Row) => nodes[numberIn(row) - 1];
  for (const row of rows) {
    const parent = page.parentOf(row);
    if (parent !== undefined) nodeOf(row).putInto(nodeOf(parent), undefined);
    const template = page.templateOf(row);
    if (template !== undefined) joinTheContent(nodeOf(template), nodeOf(row));
  }
  return nodeOf;
}
