import { ConstantsOfANode } from "lumeki/src/nodes/constants";
import { areEqual } from "lumeki/src/nodes/equal";
import { rowOf, treeOf } from "lumeki/src/nodes/keys";
import { listOf } from "lumeki/src/nodes/lists";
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

export abstract class Node extends ConstantsOfANode {
  readonly #tree: Tree;
  readonly #row: Row;

  constructor(tree: Tree, row: Row) {
    super();
    this.#tree = tree;
    this.#row = row;
    Object.defineProperty(this, "asComparedByTests", comparedByTests);
  }

  static isNode(value: unknown): value is Node {
    return typeof value === "object" && value !== null && #tree in value;
  }

  get [treeOf]() {
    return this.#tree;
  }

  get [rowOf]() {
    return this.#row;
  }

  get nodeType() {
    return typeOfAKind[this.#tree.page.kindOf(this.#row)];
  }

  get nodeName() {
    const { page } = this.#tree;
    const kind = page.kindOf(this.#row);
    const name = nameOfAKind.get(kind);
    if (name !== undefined) return name;
    return kind === "html"
      ? page.nameOf(this.#row).toUpperCase()
      : page.nameOf(this.#row);
  }

  get nodeValue() {
    const { page } = this.#tree;
    const kind = page.kindOf(this.#row);
    return kind === "text" || kind === "comment"
      ? page.characterDataOf(this.#row)
      : null;
  }

  get textContent() {
    const { page } = this.#tree;
    const kind = page.kindOf(this.#row);
    return page.isElement(this.#row) || kind === "fragment"
      ? page.textInside(this.#row)
      : this.nodeValue;
  }

  get ownerDocument() {
    return this.#tree.documentAround(this.#row);
  }

  get parentNode() {
    return this.#tree.nodeOrNull(this.#tree.page.parentOf(this.#row));
  }

  get parentElement() {
    const { page } = this.#tree;
    const parent = page.parentOf(this.#row);
    return this.#tree.elementOrNull(
      parent !== undefined && page.isElement(parent) ? parent : undefined,
    );
  }

  get childNodes() {
    return listOf(
      "childNodes",
      this.#tree.page
        .childrenOf(this.#row)
        .map((child) => this.#tree.nodeAt(child)),
    );
  }

  get firstChild() {
    return this.#tree.nodeOrNull(this.#tree.page.firstChildOf(this.#row));
  }

  get lastChild() {
    return this.#tree.nodeOrNull(this.#tree.page.lastChildOf(this.#row));
  }

  get previousSibling() {
    return this.#tree.nodeOrNull(this.#tree.page.previousOf(this.#row));
  }

  get nextSibling() {
    return this.#tree.nodeOrNull(this.#tree.page.nextOf(this.#row));
  }

  hasChildNodes() {
    return this.#tree.page.firstChildOf(this.#row) !== undefined;
  }

  contains(other: Node | null) {
    if (other === null) return false;
    return (
      other === this ||
      (other.#tree === this.#tree &&
        this.#tree.page.isInside(other.#row, this.#row))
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
    const direction =
      other.#row > this.#row
        ? this.DOCUMENT_POSITION_FOLLOWING
        : this.DOCUMENT_POSITION_PRECEDING;
    return this.#root === other.#root
      ? direction
      : direction |
          this.DOCUMENT_POSITION_DISCONNECTED |
          this.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  }

  get #root() {
    const { page } = this.#tree;
    let root = this.#row;
    for (
      let parent = page.parentOf(root);
      parent !== undefined;
      parent = page.parentOf(root)
    )
      root = parent;
    return this.#tree.nodeAt(root);
  }

  isEqualNode(other: Node | null) {
    return (
      other !== null &&
      areEqual({
        one: { page: this.#tree.page, row: this.#row },
        other: { page: other.#tree.page, row: other.#row },
      })
    );
  }
}
