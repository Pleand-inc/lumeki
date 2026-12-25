import { insert, setCharacterData, takeOut } from "lumeki/src/nodes/changes";
import { ConstantsOfANode } from "lumeki/src/nodes/constants";
import type { Document } from "lumeki/src/nodes/document";
import { areEqual } from "lumeki/src/nodes/equal";
import { findTreeOf, rowOf, treeOf } from "lumeki/src/nodes/keys";
import { listOf, type PlaceInAList } from "lumeki/src/nodes/lists";
import type { Tree } from "lumeki/src/nodes/tree";
import type { Row } from "lumeki/src/numbers";
import type { KindOfARow } from "lumeki/src/page";
import { Serializer } from "lumeki/src/serialize";

const typeOfAKind = {
  nothing: 0,
  html: 1,
  svg: 1,
  mathml: 1,
  text: 3,
  comment: 8,
  document: 9,
  doctype: 10,
  fragment: 11,
} as const satisfies Record<KindOfARow, unknown>;

const nameOfAKind = new Map<KindOfARow, string>([
  ["text", "#text"],
  ["comment", "#comment"],
  ["document", "#document"],
  ["fragment", "#document-fragment"],
]);

const comparedByTests = {
  enumerable: true,
  get(this: Node) {
    const { page } = this[treeOf];
    return new Serializer(page, "of their names").htmlOf(this[rowOf]);
  },
} satisfies PropertyDescriptor;

function rootOf(node: Node) {
  const { page } = node[treeOf];
  let root = node[rowOf];
  for (
    let parent = page.parentOf(root);
    parent !== undefined;
    parent = page.parentOf(root)
  )
    root = parent;
  return node[treeOf].nodeAt(root);
}

const placesWithoutASharedRoot = new WeakMap<Node, PlaceInAList>();

let nextPlaceWithoutASharedRoot = 0;

function placeWithoutASharedRoot(node: Node) {
  const known = placesWithoutASharedRoot.get(node);
  if (known !== undefined) return known;
  const place = nextPlaceWithoutASharedRoot;
  nextPlaceWithoutASharedRoot += 1;
  placesWithoutASharedRoot.set(node, place);
  return place;
}

export abstract class Node extends ConstantsOfANode {
  declare [rowOf]: Row;
  declare readonly [findTreeOf]: Tree["itself"];

  constructor(tree: Tree, row: Row) {
    super();
    Object.defineProperty(this, rowOf, { value: row, writable: true });
    Object.defineProperty(this, findTreeOf, { value: tree.itself });
    Object.defineProperty(this, "asComparedByTests", comparedByTests);
  }

  static isNode(value: unknown): value is Node {
    return typeof value === "object" && value !== null && findTreeOf in value;
  }

  get [treeOf]() {
    return this[findTreeOf]();
  }

  get nodeType() {
    return typeOfAKind[this[treeOf].page.kindOf(this[rowOf])];
  }

  get nodeName() {
    const { page } = this[treeOf];
    const kind = page.kindOf(this[rowOf]);
    const name = nameOfAKind.get(kind);
    if (name !== undefined) return name;
    return kind === "html"
      ? page.nameOf(this[rowOf]).toUpperCase()
      : page.nameOf(this[rowOf]);
  }

  get nodeValue() {
    const { page } = this[treeOf];
    const kind = page.kindOf(this[rowOf]);
    return kind === "text" || kind === "comment"
      ? page.characterDataOf(this[rowOf])
      : null;
  }

  set nodeValue(data: string | null) {
    const kind = this[treeOf].page.kindOf(this[rowOf]);
    if (kind === "text" || kind === "comment") setCharacterData(this, data);
  }

  abstract get textContent(): string | null;

  abstract set textContent(text: string | null);

  abstract get ownerDocument(): Document | null;

  get parentNode() {
    return this[treeOf].nodeOrNull(this[treeOf].page.parentOf(this[rowOf]));
  }

  get parentElement() {
    const { page } = this[treeOf];
    const parent = page.parentOf(this[rowOf]);
    return this[treeOf].elementOrNull(
      parent !== undefined && page.isElement(parent) ? parent : undefined,
    );
  }

  get childNodes() {
    return listOf(
      "childNodes",
      this[treeOf].page
        .childrenOf(this[rowOf])
        .map((child) => this[treeOf].nodeAt(child)),
    );
  }

  get firstChild() {
    return this[treeOf].nodeOrNull(this[treeOf].page.firstChildOf(this[rowOf]));
  }

  get lastChild() {
    return this[treeOf].nodeOrNull(this[treeOf].page.lastChildOf(this[rowOf]));
  }

  get previousSibling() {
    return this[treeOf].nodeOrNull(this[treeOf].page.previousOf(this[rowOf]));
  }

  get nextSibling() {
    return this[treeOf].nodeOrNull(this[treeOf].page.nextOf(this[rowOf]));
  }

  appendChild<Child extends Node>(child: Child) {
    insert(child, this, null);
    return child;
  }

  insertBefore<Child extends Node>(child: Child, before: Node | null) {
    insert(child, this, before ?? null);
    return child;
  }

  removeChild<Child extends Node>(child: Child) {
    takeOut(child, this);
    return child;
  }

  hasChildNodes() {
    return this[treeOf].page.firstChildOf(this[rowOf]) !== undefined;
  }

  contains(other: Node | null) {
    if (other === null) return false;
    return (
      other === this ||
      (other[treeOf] === this[treeOf] &&
        this[treeOf].page.isInside(other[rowOf], this[rowOf]))
    );
  }

  compareDocumentPosition(other: Node) {
    if (other === this) return 0;
    if (this.contains(other))
      return (
        this.DOCUMENT_POSITION_CONTAINED_BY | this.DOCUMENT_POSITION_FOLLOWING
      );
    if (other.contains(this))
      return this.DOCUMENT_POSITION_CONTAINS | this.DOCUMENT_POSITION_PRECEDING;
    if (rootOf(this) === rootOf(other))
      return this[treeOf].page.isBefore(this[rowOf], other[rowOf])
        ? this.DOCUMENT_POSITION_FOLLOWING
        : this.DOCUMENT_POSITION_PRECEDING;
    return (
      this.DOCUMENT_POSITION_DISCONNECTED |
      this.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC |
      (placeWithoutASharedRoot(this) < placeWithoutASharedRoot(other)
        ? this.DOCUMENT_POSITION_FOLLOWING
        : this.DOCUMENT_POSITION_PRECEDING)
    );
  }

  isEqualNode(other: Node | null) {
    return (
      other !== null &&
      areEqual({
        one: { page: this[treeOf].page, row: this[rowOf] },
        other: { page: other[treeOf].page, row: other[rowOf] },
      })
    );
  }
}
