import type { StateOfTheNodes } from "lumeki/src/forms/state";
import {
  changeAnAttribute,
  moveTheParts,
  startTheStateOf,
} from "lumeki/src/forms/steps-of-a-change";
import { joinTheContent, LinkedNode, linkedIn } from "lumeki/src/linked-node";
import type { KindOfAnElement } from "lumeki/src/nodes/members";
import type { Row } from "lumeki/src/numbers";
import { type Attribute, attributesIn, Page } from "lumeki/src/page";
import { attributesWithANamespace } from "lumeki/src/selectors/names";

function placeOfAnAttribute(words: readonly string[], name: string) {
  for (let at = 0; at < words.length; at += 2)
    if (words[at] === name) return at;
  return -1;
}

function pathTo(node: LinkedNode) {
  const path = [node];
  for (let above = node.parent; above !== undefined; above = above.parent)
    path.push(above);
  return path.toReversed();
}

function comesAfter(node: LinkedNode, sibling: LinkedNode) {
  let after = sibling.next;
  while (after !== undefined && after !== node) after = after.next;
  return after !== undefined;
}

function following(node: LinkedNode, around: LinkedNode) {
  if (node.first !== undefined) return node.first;
  let at = node;
  while (at !== around) {
    if (at.next !== undefined) return at.next;
    if (at.parent === undefined) return undefined;
    at = at.parent;
  }
  return undefined;
}

interface PlaceOfANode {
  parent: Row;
  next: Row | undefined;
}

export class PageOfLinkedNodes extends Page {
  readonly document: LinkedNode;
  readonly fields: StateOfTheNodes;
  readonly isInQuirksMode: boolean;
  readonly #attributesWithoutTheirNamespace = new WeakMap<
    LinkedNode,
    Set<string>
  >();

  constructor(
    document: LinkedNode,
    fields: StateOfTheNodes,
    isInQuirksMode: boolean,
  ) {
    super();
    this.document = document;
    this.fields = fields;
    this.isInQuirksMode = isInQuirksMode;
  }

  addElement(kind: KindOfAnElement, name: string) {
    const element = new LinkedNode(kind, name);
    if (kind === "html" && name === "template")
      joinTheContent(element, this.addFragment());
    startTheStateOf(this, element);
    return element;
  }

  addFragment() {
    return new LinkedNode("fragment", "");
  }

  addText(data: string) {
    return new LinkedNode("text", data);
  }

  putIn(row: Row, { parent, next }: PlaceOfANode) {
    this.takeOut([row]);
    moveTheParts(this, [row], () => {
      linkedIn(row).putInto(
        linkedIn(parent),
        next === undefined ? undefined : linkedIn(next),
      );
    });
  }

  takeOut(rows: readonly Row[]) {
    const parts = rows.filter((row) => this.parentOf(row) !== undefined);
    moveTheParts(this, parts, () => {
      for (const part of parts) linkedIn(part).takeOut();
    });
  }

  setCharacterData(row: Row, data: string) {
    linkedIn(row).text = data;
  }

  setAttribute(element: Row, attribute: Attribute) {
    changeAnAttribute(this, { element, name: attribute.name }, () => {
      this.#writeTheAttribute(linkedIn(element), attribute);
    });
  }

  #writeTheAttribute(node: LinkedNode, { name, value }: Attribute) {
    node.words ??= [];
    const at = placeOfAnAttribute(node.words, name);
    if (at === -1) {
      node.words.push(name, value);
      if (attributesWithANamespace.has(name))
        this.#leaveOutTheNamespace(node, name);
    } else node.words[at + 1] = value;
  }

  #leaveOutTheNamespace(element: LinkedNode, attribute: string) {
    const known = this.#attributesWithoutTheirNamespace.get(element);
    if (known === undefined)
      this.#attributesWithoutTheirNamespace.set(element, new Set([attribute]));
    else known.add(attribute);
  }

  isWithoutItsNamespace(element: Row, attribute: string) {
    return (
      this.#attributesWithoutTheirNamespace
        .get(linkedIn(element))
        ?.has(attribute) === true
    );
  }

  removeAttribute(element: Row, name: string) {
    const words = linkedIn(element).words ?? [];
    const at = placeOfAnAttribute(words, name);
    if (at === -1) return;
    changeAnAttribute(this, { element, name }, () => {
      words.splice(at, 2);
    });
  }

  kindOf(row: Row) {
    return linkedIn(row).kind;
  }

  isElement(row: Row) {
    const { kind } = linkedIn(row);
    return kind === "html" || kind === "svg" || kind === "mathml";
  }

  nameOf(row: Row) {
    return linkedIn(row).text;
  }

  publicIdOf(doctype: Row) {
    return linkedIn(doctype).words?.[0] ?? "";
  }

  systemIdOf(doctype: Row) {
    return linkedIn(doctype).words?.[1] ?? "";
  }

  characterDataOf(row: Row) {
    return linkedIn(row).text;
  }

  attributesOf(element: Row) {
    return attributesIn(linkedIn(element).words ?? []);
  }

  attributeOf(element: Row, name: string) {
    const { words } = linkedIn(element);
    if (words === undefined) return undefined;
    const at = placeOfAnAttribute(words, name);
    return at === -1 ? undefined : words[at + 1];
  }

  parentOf(row: Row) {
    return linkedIn(row).parent;
  }

  previousOf(row: Row) {
    return linkedIn(row).previous;
  }

  nextOf(row: Row) {
    return linkedIn(row).next;
  }

  firstChildOf(row: Row) {
    return linkedIn(row).first;
  }

  lastChildOf(row: Row) {
    return linkedIn(row).last;
  }

  contentOf(row: Row) {
    const { kind, contentOrTemplate } = linkedIn(row);
    return kind === "fragment" ? undefined : contentOrTemplate;
  }

  templateOf(row: Row) {
    const { kind, contentOrTemplate } = linkedIn(row);
    return kind === "fragment" ? contentOrTemplate : undefined;
  }

  isInside(row: Row, around: Row) {
    let above = linkedIn(row).parent;
    while (above !== undefined && above !== around) above = above.parent;
    return above !== undefined;
  }

  isBefore(row: Row, other: Row) {
    if (row === other || this.isInside(row, other)) return false;
    if (this.isInside(other, row)) return true;
    const path = pathTo(linkedIn(row));
    const others = pathTo(linkedIn(other));
    const parting = path.findIndex((each, place) => each !== others[place]);
    return comesAfter(others[parting], path[parting]);
  }

  rowsInside(around: Row, isWanted: (row: Row) => boolean) {
    const top = linkedIn(around);
    const found = new Array<Row>();
    for (
      let at = following(top, top);
      at !== undefined;
      at = following(at, top)
    )
      if (isWanted(at)) found.push(at);
    return found;
  }

  firstRowInside(around: Row, isWanted: (row: Row) => boolean) {
    const top = linkedIn(around);
    for (
      let at = following(top, top);
      at !== undefined;
      at = following(at, top)
    )
      if (isWanted(at)) return at;
    return undefined;
  }
}
